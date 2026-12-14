# 代码来源与授权范围

小鲨记账是独立项目，与鲨鱼记账官方产品无关联。

账目模型和 SQLite 存储改编自 [SukiNya591/baifan-jizhang](https://github.com/SukiNya591/baifan-jizhang/tree/67ad3b73e46a98c975f02b809710d8fa1396595f)，原作者为 SukiNya591，原代码采用 MIT 许可。

| 上游原件 | 当前文件 | 主要修改 |
| --- | --- | --- |
| [Db.java](upstream/Db.java) | [Db.java](java/Db.java) | 扩充交易字段，增加预算、事务恢复和整型金额存储 |
| [Expense.java](upstream/Expense.java) | [Expense.java](java/Expense.java) | 支持买入、卖出、分红和估值，增加份额及手续费 |

原件位于上游 `app/src/main/java/com/suqingyue/baifan/`。完整版权及许可声明见 [upstream/LICENSE](upstream/LICENSE)、[assets/LICENSE.txt](assets/LICENSE.txt) 和应用内「关于与开源许可」。

上游 MIT 声明适用于相应的上游代码。仓库新增部分尚未另行指定许可证。
