---
title: 两条记录在同一秒创建，分页时谁排在前面？
description: 同一份数据，只换一个索引，第一页就从 41 变成了 42。给创建时间补上第二个排序条件后，两次查询才得到同样的顺序。
pubDatetime: 2026-12-12T00:00:00+08:00
ogHighlight: 41 → 42
env: 实测 SQLite 3.51.0
testedOn: 2026-12-12
tags: [项目复盘, SQL, Java]
draft: true
---

假设列表里只有两条记录，编号分别是 41 和 42，创建时间都是上午十点整。每页只放一条，按创建时间倒序。第一页应该显示哪一条？

只看时间，两个答案都说得通。这个区别在一页放得下两条记录时很容易被忽略。把页大小改成 1，谁排在前面就直接决定了第一页的内容。

下面的 SQL 在 SQLite 3.51.0 上实测。对于 H2 的 MySQL 兼容模式，我只查阅了项目的[测试配置](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/test/resources/application-test.yml#L1-L5)。

## 只换索引，第一页就变了

下面是一个独立的小实验。用 SQLite 3.51.0 建一张临时表，先把索引里时间相同的记录按编号升序排列。

```sql
CREATE TEMP TABLE t (
  id INTEGER PRIMARY KEY,
  created TEXT
);
INSERT INTO t VALUES (41, '10:00'), (42, '10:00');
CREATE INDEX idx ON t(created DESC, id ASC);
```

每次都查两页。第一条查询只指定时间，第二条再要求编号大的排在前面。把两条语句里的 `OFFSET 0` 换成 `OFFSET 1` 就是第二页。

```sql
SELECT id FROM t
ORDER BY created DESC
LIMIT 1 OFFSET 0;

SELECT id FROM t
ORDER BY created DESC, id DESC
LIMIT 1 OFFSET 0;
```

保留表里的数据，换一个索引，再查一遍。

```sql
DROP INDEX idx;
CREATE INDEX idx ON t(created DESC, id DESC);
```

下面每一格都按「第一页 → 第二页」记录查询结果。

| 索引中同一时间的编号顺序 | 只按时间 | 时间相同再按编号倒序 |
| ------------------------ | -------- | -------------------- |
| 升序                     | 41 → 42  | 42 → 41              |
| 倒序                     | 42 → 41  | 42 → 41              |

两轮查询的页码、每页条数和偏移量都没动。单独检查页码计算，解释不了第一列结果为什么变了。区别在于原来的排序条件允许两种答案，数据库选择的访问顺序恰好让它们都出现了。其他数据库或执行计划未必会复现相同的变化。

## 把先后顺序写进查询

[Scaffold 的这次提交](https://github.com/wumingshi271/Scaffold/commit/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6)里，分页查询原来只按创建时间倒序。改动落在 [UserServiceImpl.java 的第 71 行](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/main/java/com/personal/scaffold/modules/service/impl/UserServiceImpl.java#L68-L72)。

```diff
- .orderByDesc(SysUser::getCreateTime);
+ .orderByDesc(SysUser::getCreateTime, SysUser::getId);
```

[建表语句](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/main/resources/sql/sys_user.sql#L1-L8)把 `id` 定义为主键。即使时间完全相同，两个不同的记录也不会再打平。编号在这里用来约定并列时的顺序，单凭它无法还原同一秒内的精确创建时刻。

[对应的接口测试](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/test/java/com/personal/scaffold/modules/controller/UserControllerTests.java#L73-L82)有一个值得保留的细节。它先创建两条记录，再把创建时间都改成 `2026-01-01 10:00:00`。这样，即使测试机器很慢，也能稳定构造时间相同的情况。接下来每页查一条，分别断言第一页拿到后创建的那条、第二页拿到先创建的那条。只断言总数等于 2，顺序颠倒也能通过。

分页参数还有一组单独的检查。[不传参数时](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/test/java/com/personal/scaffold/modules/controller/UserControllerTests.java#L53-L55)，测试期望默认第 1 页、每页 10 条。[传空值、页码为 0 或页大小为 101 时](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/test/java/com/personal/scaffold/modules/controller/UserControllerTests.java#L62-L71)，测试期望响应体里的业务码是 `40000`。[参数定义](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/main/java/com/personal/scaffold/modules/dto/UserPageQueryDTO.java#L13-L22)也把非空和取值范围分开约束。

## 翻页途中多出一条记录呢

假设第一次查询拿到了 42。翻页前，往刚才的临时表插入一条时间更晚的记录。

```sql
INSERT INTO t VALUES (43, '10:01');

SELECT id FROM t
ORDER BY created DESC, id DESC
LIMIT 1 OFFSET 1;
```

现在顺序是 43、42、41。第二页跳过 43，读到的又是 42。每一次查询的顺序都很明确，两次请求面对的数据却变了。

所以这次改动能保证的是，**数据不变时，每条记录都有确定的位置**。如果列表在翻页期间频繁插入新内容，还要单独考虑是否从上一页最后一条记录的时间和编号继续往后查。

上面列出的是该版本测试代码中的断言，本文没有重跑这套 Java 测试，也没有在 MySQL 上测量执行计划。

我把这两种现象整理在了 [《数据密集型应用系统设计》的分页笔记](../../shelf/?cat=book#shelf-ddia)里。索引章节解释了为什么同一份数据换个索引，排在第一的记录就可能变了。事务章节则提醒我先确认两次查询能不能看到同一份数据。
