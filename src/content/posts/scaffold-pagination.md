---
title: 两条记录在同一秒创建，分页时谁排在前面？
description: 同一份数据，只换一个索引，第一页就从 41 变成了 42。给排序补上唯一主键后顺序才稳定，再看翻页中途插入新记录时为什么还需要游标分页。
pubDatetime: 2026-12-24T11:00:00+08:00
ogHighlight: 41 → 42
env: 实测 SQLite 3.51.0 · Scaffold 源码核对
testedOn: 2026-12-24
tags: [项目复盘, SQL, Java]
featured: true
draft: false
---

假设列表里只有两条记录，编号分别是 41 和 42，创建时间都是上午十点整。每页只放一条，按创建时间倒序。第一页应该显示哪一条？

只看时间，两个答案都说得通。平时每页显示 10 条时，两条并列记录经常落在同一页里，先后颠倒也很容易被忽略。一旦翻页边界恰好切在它们中间——或者把页大小缩到 1——谁排在前面就会直接决定第一页看到谁，甚至让同一条记录在不同查询里来回跳页。

结论先写在前面：**只按非唯一的时间字段分页，顺序本身就是未定义的。** 补上唯一主键作为第二排序条件，可以保证数据不变时每页结果唯一；如果翻页期间还会不断插入新数据，则需要进一步评估游标（Keyset）分页。

下面的 SQL 实验与执行计划均在 **SQLite 3.51.0** 上实际运行验证。对于 Scaffold 项目的 H2 MySQL 兼容模式与 Java 测试断言，本文仅基于该提交的源码与[测试配置](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/test/resources/application-test.yml#L1-L5)做核对。

## 只换索引，第一页就变了

下面是一个可以独立复现的最小实验。在 SQLite 3.51.0 中建一张临时表，插入两条创建时间完全相同的记录，先建一个「时间倒序、编号升序」的联合索引。

```sql
CREATE TEMP TABLE t (
  id INTEGER PRIMARY KEY,
  created TEXT
);
INSERT INTO t VALUES (41, '10:00'), (42, '10:00');
CREATE INDEX idx ON t(created DESC, id ASC);
```

分别用两条查询拉取两页（把 `OFFSET 0` 换成 `OFFSET 1` 就是第二页）：第一条只按创建时间倒序，第二条在时间相同时追加 `id DESC`。

```sql
SELECT id FROM t
ORDER BY created DESC
LIMIT 1 OFFSET 0;

SELECT id FROM t
ORDER BY created DESC, id DESC
LIMIT 1 OFFSET 0;
```

接下来表里的数据一行不动，只把索引换成「时间倒序、编号倒序」，再跑一遍完全相同的两对查询。

```sql
DROP INDEX idx;
CREATE INDEX idx ON t(created DESC, id DESC);
```

顺手在每条查询前加上 `EXPLAIN QUERY PLAN`，把结果（按「第一页 → 第二页」记录）和执行计划摆在同一张表里：

| 索引定义                  | 只按 `created DESC`             | `created DESC, id DESC`                            |
| ------------------------- | ------------------------------- | -------------------------------------------------- |
| `(created DESC, id ASC)`  | **41 → 42**<br>覆盖索引顺序扫描 | **42 → 41**<br>覆盖索引扫描 + 临时 B-Tree 补排末项 |
| `(created DESC, id DESC)` | **42 → 41**<br>覆盖索引顺序扫描 | **42 → 41**<br>覆盖索引顺序扫描（无需临时排序）    |

两轮查询的数据、页码、页大小和偏移量完全没变。如果只盯着应用层的页码计算查问题，根本解释不了第一列为什么从 `41 → 42` 翻成了 `42 → 41`。

执行计划把原因摊在了明面上：当查询只写 `ORDER BY created DESC` 时，SQLite 在两种索引下都选择了 `SCAN t USING COVERING INDEX idx`，直接顺着索引里的物理顺序吐出结果——索引里并列记录的 `id` 是升序还是倒序，悄悄决定了第一页的答案。

而补上 `, id DESC` 后，不仅结果稳定固定为 `42 → 41`，还能观察到一条顺带的索引细节：在 `(created DESC, id ASC)` 上，SQLite 需要追加一步 `USE TEMP B-TREE FOR LAST TERM OF ORDER BY` 给并列项重排；换成 `(created DESC, id DESC)` 后，索引顺序与 `ORDER BY` 完全对齐，临时排序步也随之消失。不同数据库优化器的具体计划会有差异，但「缺少唯一决胜键就不存在确定顺序」这条规则通用。

## 把先后顺序写进查询和测试

[Scaffold 的这次修复提交](https://github.com/wumingshi271/Scaffold/commit/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6)里，用户分页查询原本只按创建时间倒序。改动落在 [UserServiceImpl.java 第 68–72 行](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/main/java/com/personal/scaffold/modules/service/impl/UserServiceImpl.java#L68-L72)：

```diff file="UserServiceImpl.java"
- .orderByDesc(SysUser::getCreateTime);
+ .orderByDesc(SysUser::getCreateTime, SysUser::getId);
```

[建表语句](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/main/resources/sql/sys_user.sql#L1-L8)把 `id` 定义为主键。即使两条记录的 `create_time` 落在同一秒，主键的唯一性也能让排序彻底消歧。需要注意语义边界：`id` 在这里负责约定**确定的并列顺序**，本身并不能反推出同一秒内谁的物理创建时间更早。

同样值得保留的是[对应接口测试的构造方式](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/test/java/com/personal/scaffold/modules/controller/UserControllerTests.java#L73-L82)。测试没有指望两次 `INSERT` 碰巧落进同一秒，而是先插入两条用户记录，再显式把它们的 `create_time` 都改成 `2026-01-01 10:00:00`，最后以 `pageSize = 1` 查两页，分别断言第一页拿到后插入的 `id`、第二页拿到先插入的 `id`。

这种写法排除了测试机器快慢带来的偶然性。如果测试只断言 `total == 2`，或者一页拉完两条记录，排序漂移就不会报警。

顺带一提，同一套测试还把分页入参边界拆开验证了：[不传参数时](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/test/java/com/personal/scaffold/modules/controller/UserControllerTests.java#L53-L55)期望默认第 1 页、每页 10 条；[传空值、页码为 0 或页大小为 101 时](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/test/java/com/personal/scaffold/modules/controller/UserControllerTests.java#L62-L71)期望业务码返回 `40000`；[参数 DTO](https://github.com/wumingshi271/Scaffold/blob/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6/src/main/java/com/personal/scaffold/modules/dto/UserPageQueryDTO.java#L13-L22) 则把非空校验与取值范围分别标清楚。

## 翻页途中多出一条记录呢

补上第二排序键之后，是不是再也不会跨页重复了？并不。

继续用上面的临时表和 `(created DESC, id DESC)` 索引。假设用户刚看完第一页（拿到 `42`），在点击「下一页」之前，系统插入了一条更新的记录 `43`。

```sql
INSERT INTO t VALUES (43, '10:01');

-- 传统 OFFSET 翻第二页
SELECT id FROM t
ORDER BY created DESC, id DESC
LIMIT 1 OFFSET 1;
```

此刻全表倒序是 `43、42、41`。`OFFSET 1` 跳过刚插进来的 `43`，返回给第二页的依然是 **`42`**。每一次单表查询的顺序都完全确定，问题出在两次请求之间数据集发生了位移——`OFFSET` 按「跳过前 N 行」计数，新行一进来，旧行就会整体往后推一格。

如果业务要求翻页过程中不能因为顶部新增而看到重复项，可以把定位方式从「跳过几行」换成「从上一页最后一条记录的 `(created, id)` 继续往后查」，也就是游标（Keyset / Seek）分页。在刚才插入 `43` 后的同一张表上实测：

```sql
-- 传入上一页最后一条记录的游标 ('10:00', 42)
SELECT id FROM t
WHERE (created, id) < ('10:00', 42)
ORDER BY created DESC, id DESC
LIMIT 1;
```

这条查询在 SQLite 3.51.0 上直接返回 **`41`**，跳过了重复的 `42`，且执行计划从全索引顺序扫描变为 `SEARCH t USING COVERING INDEX idx (created<?)`，不再随着翻页加深而线性跳过前面所有行。如果目标数据库或 ORM 不便直接写行值元组比较，也可以等价展开成：

```sql
SELECT id FROM t
WHERE created < '10:00'
   OR (created = '10:00' AND id < 42)
ORDER BY created DESC, id DESC
LIMIT 1;
```

在 SQLite 3.51.0 上，展开写法得到完全一致的结果（`41`）和索引检索计划。

把三种写法放到工程取舍里看，其实各有边界：

| 方案                                  | 静态数据顺序稳定          | 新增记录防跨页重复 | 支持直接跳第 N 页    | 典型适用场景                     |
| ------------------------------------- | ------------------------- | ------------------ | -------------------- | -------------------------------- |
| 只按时间 `OFFSET`                     | 不稳定（受索引/计划影响） | 否                 | 是                   | 不推荐用于分页                   |
| 时间 + 主键 `OFFSET`（Scaffold 当前） | **稳定**                  | 否                 | **是**               | 后台管理列表、低频写入、需要跳页 |
| 时间 + 主键 游标 / Keyset             | **稳定**                  | **是**             | 否（仅支持前后翻页） | 信息流、日志流、高频写入深翻页   |

Scaffold 属于后台用户管理表格，需要页码跳转且同一批翻页内写入频率低，用「时间 + 主键 `OFFSET`」补齐确定性是最贴合成本的改法；但如果换成高频写入的时间线或无限滚动列表，就要果断切换到游标分页。

## 验证边界与延伸阅读

- **本文实测范围**：上文所有建表、切换索引、并发插入、游标分页 SQL 及其 `EXPLAIN QUERY PLAN` 输出，均在本地 SQLite 3.51.0 实际运行核对过。
- **未重跑范围**：Scaffold 仓库的 Java 单元测试断言与 H2 配置来自提交 `d59454d` 源码阅读，本文没有在本地重新执行 Maven 测试，也没有在生产 MySQL 上采集真实执行计划。

如果你对背后的仓库上下文和理论依据感兴趣，可以顺着这两处继续看：

- 项目卡片与原始代码入口：[关于页 · Scaffold 项目实践](../../about/#project-scaffold)
- 索引顺序与跨请求快照隔离的读书摘录：[《数据密集型应用系统设计》的分页笔记](../../shelf/?cat=book#shelf-ddia)
