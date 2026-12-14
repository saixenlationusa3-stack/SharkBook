<p align="center">
  <img src="docs/shark.svg" alt="SharkBook" width="124">
</p>

<h1 align="center">小鲨记账 · SharkBook</h1>

<p align="center"><strong>今天花了多少，房租哪天交，基金卖出赚了多少？</strong><br>
一个离线的 Android 账本，把生活开销和投资盈亏分开算。</p>

<p align="center">
  <a href="https://github.com/saixenlationusa3-stack/SharkBook/releases/download/v1.2.0/SharkBook-1.2.0.apk"><img alt="下载 Android APK v1.2.0" src="https://img.shields.io/badge/下载_APK-v1.2.0-FFDA57?style=for-the-badge&logo=android&logoColor=white&labelColor=182C40"></a>
</p>

<p align="center">
  <a href="https://github.com/saixenlationusa3-stack/SharkBook/releases/tag/v1.2.0">安装与更新</a> ·
  <a href="docs/guide.md">使用指南</a> ·
  <a href="docs/build.md">源码构建</a> ·
  <a href="https://github.com/saixenlationusa3-stack/SharkBook/issues/new/choose">反馈问题</a> ·
  <a href="README.en.md">English</a>
</p>

<p align="center">Android 8.0+　·　免登录　·　无广告　·　无需联网　·　人民币记账</p>

<p align="center">
  <img width="31%" alt="日常明细，显示月结余、收入、支出和预算" src="docs/screens/home.png">
  <img width="31%" alt="房租到期，可填写金额、稍后处理或跳过本次" src="docs/screens/fixedDue.png">
  <img width="31%" alt="理财持仓，分别展示持有成本、持仓盈亏和已实现盈亏" src="docs/screens/invest.png">
</p>
<p align="center"><sub>应用界面预览 · 使用演示数据，首次安装从空账本开始</sub></p>

## 买了 10,000 元基金，这个月就多花了 10,000 元吗？

如果把买基金记成支出，月预算会立刻超标。等到赎回时再把到账金额全记成收入，又很难看出到底赚了多少。

在小鲨记账里，**午饭和房租记入日常收支，基金买卖单独记入理财**。买入本金不会挤占生活预算。卖出一部分时，应用会算出卖掉这部分的成本和实际盈亏。

| 一笔理财，从买入到部分卖出 | 账上发生了什么 |
| --- | --- |
| 花 10,000 元买入 10,000 份，另付手续费 10 元 | 持有成本 10,010 元，日常支出不变 |
| 卖出 3,000 份，成交 3,100 元，手续费 2 元 | 到账 3,098 元，扣除对应成本 3,003 元，**赚了 95 元** |
| 又收到 25 元现金分红 | 累计已实现盈亏为 **+120 元** |
| 将剩余份额的总市值更新为 7,140 元 | 剩余成本 7,007 元，持仓盈亏为 **+133 元** |

多次买入按移动加权平均成本计算。市值手动更新，应用不连接银行或券商，也不能下单。[查看计算规则](docs/guide.md#理财怎么记)

## 每天少翻几次分类，每月少漏一笔房租

- **常用分类自己往前排。** 左右滑动查看 44 个支出分类和 16 个收入分类。收支分别统计使用频率，自定义分类也参与排序。
- **房租固定，水电费每月都变。** 为每笔固定支出单独设置日期和时间。房租可以预填金额，水电费可以等账单到了再填。确认后才入账，也可以稍后处理或跳过本次。
- **午休记一次，睡前再补一次。** 两条每日提醒各有独立开关。点通知直接打开记账页。
- **月底能查清钱花在哪。** 看预算余额、分类占比和近六个月趋势，点分类查明细。理财流水可按月份和买入、卖出、分红、估值筛选。

<details>
<summary>展开查看常用分类、支出统计和双时段提醒</summary>

<p align="center">
  <img width="31%" alt="按使用频率排序的常用分类" src="docs/screens/ranked.png">
  <img width="31%" alt="支出分类占比和六个月趋势" src="docs/screens/stats.png">
  <img width="31%" alt="两条独立的每日记账提醒" src="docs/screens/reminder.png">
</p>
</details>

## 开始使用

1. [下载 SharkBook-1.2.0.apk](https://github.com/saixenlationusa3-stack/SharkBook/releases/download/v1.2.0/SharkBook-1.2.0.apk)，在 Android 手机上安装。已有同签名旧版可直接更新，升级前建议先备份。
2. 点底部 **记一笔** 记录今天的开销，再到 **我的 → 每月固定支出** 添加房租。提醒需要系统通知权限，后台送达时间会受手机省电策略影响。
3. 有基金或存款时，从 **理财 → 买入** 开始。只想记日常开销，也可以直接使用明细和预算。

> **账本只保存在这台手机上。** 应用[没有申请联网权限](AndroidManifest.xml)，也没有账号找回或云同步。换机或卸载前，请在「我的 → 导出备份」保存 JSON 文件。备份是明文，请妥善保管。恢复会替换当前账本。

[安装包校验与测试范围](docs/build.md#发布包校验) · [使用与常见问题](docs/guide.md) · [版本变化](CHANGELOG.md)

## 参与项目

想改进某个记账步骤？欢迎在 [Issues](https://github.com/saixenlationusa3-stack/SharkBook/issues/new/choose) 描述你的使用场景。反馈时请用虚构金额和产品名，避免上传真实账单或备份文件。

如果小鲨帮你分清了生活费和投资本金，欢迎点一个 **Star**，让更多有同样困扰的人找到它。

## 致谢与授权

数据库和账目模型改编自 [SukiNya591 的白饭记账](https://github.com/SukiNya591/baifan-jizhang/tree/67ad3b73e46a98c975f02b809710d8fa1396595f)。感谢作者开放代码。仓库保留了[原始文件及 MIT 许可](upstream/)，详细改动见[来源说明](NOTICE.md)。

小鲨记账是独立项目，与鲨鱼记账官方产品无关联。
