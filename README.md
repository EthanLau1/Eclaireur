# Eclaireur

[中文](#eclaireur) · [English](#eclaireur-english)

Eclaireur 是一个决策支持原型，面向**拥有持续积累的业务数据，希望从历史变化中发现规律，并且能够根据这些规律提前采取行动的组织**。

项目源于杭州 AI 数据大赛中的一个问题：如果上游水质变化总比下游异常早出现，监测人员能否在异常发生前收到提醒，及时安排采样？要回答它，既要核对这种现象在新数据中是否重现，也要扣除数据上报和人员响应所需的时间。

**目标**是从历史记录中找出候选规律，用后续数据检验它们，再帮助相关岗位决定何时复核、如何调配资源，并跟踪行动效果。

**现状**是可在本机运行的研究原型。它能批量导入 CSV、识别趋势和突变、筛查指标间的先后关系，支持历史回放、预警和岗位回执。尚未证明能稳定预测真实业务风险、识别因果关系或节省成本，也未在政府或大型企业生产环境中验证。

[查看技术边界与迭代计划](#技术边界与迭代计划) · [与代表性工具对照](#与代表性工具对照) · [本地运行](#本地运行)

## 应用设想一 · 政府教育规划

以教育为例，政府可以根据出生人口、人口迁移和在校学生等数据，提前掌握未来几年的入学需求。

但小学、初中和高中的入学高峰往往出现在不同年份。如何安排学校建设、师资调配和财政投入，既能满足高峰期的入学需求，又能避免高峰过后校舍闲置，是多个部门需要共同解决的问题。

以下是设想中的工作流程，尚未在学校规划中验证。相关部门可结合已有的生源预测、学校建设计划和财政预算，提前提示未来可能出现的资源紧张或闲置风险，为相关部门提供决策参考。

- **教育部门**可以提前规划学位分配、师资调配和不同学段之间的校舍复用。
- **建设部门**可以根据未来需求，评估学校的建设规模、开工时间和交付计划。
- **财政部门**可以比较新建、改造和资源共享等不同方案的成本，合理安排财政支出。

通过提前预警，带动各部门围绕未来的实际需求共同制定计划，减少重复建设和资源浪费。

## 应用设想二 · 企业产销协调

以制造业为例，企业可以结合历史销量、市场变化、现有库存和生产能力，预判未来一段时间的供需情况。

当市场需求持续增长，而生产能力、原材料供应或库存难以满足未来需求时，企业可能面临交付延期、临时采购和生产成本上升等问题。

在这个尚未落地验证的设想中，系统将提示潜在的供需缺口和经营风险，为企业各部门提供下一步行动参考。

- **销售部门**可以提前确认客户需求、订单数量和交付时间。
- **生产部门**可以评估现有产能，合理调整生产计划和人员安排。
- **采购部门**可以提前核实原材料库存、供应周期及采购成本。
- **财务部门**可以根据采购和生产计划，提前安排资金，评估成本变化对利润的影响。

通过提前预警，带动企业内部各部门协同准备，降低临时采购、库存积压和订单延期带来的经营风险。

## 技术边界与迭代计划

P0 优先解决分析范围和结果可信度。P1 关注提醒能否转化为有效行动。下表的验收条件均为后续计划。

| 方向 | 已有能力与限制 | 如何验收下一步 |
| --- | --- | --- |
| P0 数据规模 | 支持增量导入。单个 CSV 上限 512 MiB。批量分析保留总体统计，只对记录数最多的 12 个对象单独分组。部分聚合依赖内存，未实现分布式计算。 | 对全部对象分区计算，核对增量与全量重算结果，公布规模、耗时、峰值内存与失败恢复结果。 |
| P0 规律发现 | 可在预设指标和时间窗口内筛查趋势、突变及滞后关系。无法自动发现任意复杂规律。 | 扩展跨表对象匹配与多时间尺度搜索。每条候选列出适用范围、独立事件总数、重现次数和反例。 |
| P0 规律验证 | 有历史回放、留出检验和简单基线比较。部分日期覆盖判断存在缺陷，大量搜索也可能偶然命中。 | 先修复不完整日期误判。区分事件、来源同步与系统写入时间，按当时可见数据滚动回放，控制多重检验误报，在未参与筛选的后续数据上比较误报、漏报及成本。 |
| P1 行动建议 | 可配置接收岗位、有效期和回执。指标间的时间差未必等于实际可用的准备时间。 | 记录送达、行动截止和处理耗时，统计多少次来得及执行，并由岗位负责人确认可选动作与资源约束。 |
| P1 行动效果 | 能记录回执和比较部分资源方案。缺少行动带来净收益的真实证据。 | 记录执行、未执行及结果，采用可比对照或分阶段试点，估算避免的损失，扣除执行、误报和系统成本，报告不确定性。 |

例如，上游指标早变了 24 小时，但数据晚到 20 小时，采样准备又需要 6 小时，即使立即通知，仍会晚 2 小时。这样的信号不应算作一次可执行的提前预警。

## 与代表性工具对照

按各工具官方文档对照具体能力，未做同数据集性能测试。以下工具覆盖不同环节，不作综合排名。

| 参考工具 | 可借鉴的能力 | Eclaireur 的差距 |
| --- | --- | --- |
| [Apache Spark Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html) | 分布式增量计算、检查点与故障恢复 | 目前主要依靠单机任务和 SQLite，尚无跨节点计算与恢复验证。 |
| [tsfresh](https://tsfresh.readthedocs.io/en/latest/text/feature_filtering.html) | 对时间序列特征做显著性检验，并控制多重检验中的错误发现 | 批量筛查尚缺同等的统计控制。候选越多，偶然命中的风险越值得关注。 |
| [DoWhy](https://www.pywhy.org/dowhy/main/user_guide/causal_tasks/estimating_causal_effects/index.html) | 明确因果假设、识别与估计干预效果、尝试反驳估计结果 | 当前的滞后关系和预测对照无法证明采取某项措施会改变结果。 |
| [Palantir Foundry Actions](https://www.palantir.com/docs/foundry/action-types/overview/) | 通过受控操作修改业务对象和关系，触发后续流程 | 本地岗位消息与回执尚未接入真实组织的身份、审批及业务系统，生产执行效果未知。 |

## 技术架构

Eclaireur 采用轻量化 Web 架构，结合数据分析、历史回测、规则计算和数据可视化，实现从数据处理、趋势分析、风险预警到行动建议的完整流程。

### 1. 前端与数据可视化

- **HTML5、CSS3、JavaScript**：构建政务端与企业端的交互界面。
- **SVG**：绘制趋势折线图、柱状图及数据对比图表。
- **响应式设计**：支持电脑、平板和手机访问。

### 2. 后端与数据处理

- **Node.js**：提供后端服务，处理用户输入、数据查询和分析请求。
- **Python**：负责原始数据处理、历史数据复算、统计分析和展示数据生成。
- **REST API、JSON**：实现前后端的数据交互。

### 3. 数据分析与预警

- **时间序列分析**：分析历史数据随时间产生的变化。
- **历史回测**：将历史预测与实际结果进行比较，评估预测误差。
- **情景推演**：根据不同的供需条件、库存、产能和资源配置情况，推算未来可能出现的变化。
- **规则引擎**：根据分析结果和业务规则，提供风险提示、下一步行动建议及需要协同的部门或岗位。

### 4. 数据安全与部署

- **SHA-256**：校验数据文件的完整性，确认分析所使用的数据版本。
- **本地运行**：支持在本地启动服务及离线运行。
- **数据来源追溯**：展示分析依据、数据来源和计算条件，方便使用者核实结果。

### 5. AI 技术扩展与本地部署建议

后续计划接入本地大语言模型和 AI Agent，进一步支持自然语言提问、跨部门数据分析、主动风险提醒及协同任务建议，并在政府和企业内部环境中开展验证。

**建议政府和企业优先采用本地部署或内部专有环境部署。** 根据实际业务和安全要求，将模型推理、数据存储与分析处理安排在自有服务器、内部网络或受控的私有云环境中，减少敏感数据向外部传输，并明确数据的访问范围与使用边界。

本地部署需要配套的数据安全与治理措施，建议在投入实际使用前逐项落实：

- **数据授权与分类分级**：明确数据来源、使用目的和授权范围，按敏感程度确定处理与共享规则。
- **身份认证与访问控制**：按部门、岗位和职责分配最小必要权限，跨部门分析先核准可访问的数据范围。
- **数据脱敏与传输保护**：对个人信息、商业秘密及其他敏感内容进行必要的脱敏处理，并结合部署环境配置传输加密、存储加密与密钥管理。
- **模型与 Agent 的操作边界**：限制工具调用、外部联网和数据导出权限；涉及资金、采购、资源调配等重要事项时，由授权人员复核确认。
- **日志审计与运行维护**：记录数据访问、模型调用及关键操作，按需保护和脱敏日志，建立备份恢复、安全更新与异常处置机制。
- **数据保留与删除**：明确输入数据、分析结果、日志和备份的保存期限及删除流程，避免无目的地长期留存。

本地部署能够为数据和系统提供更直接的控制条件，但仍需结合实际业务落实安全管理、风险评估与合规要求。以上为部署建议与后续建设方向，具体措施应由使用单位结合自身制度和适用要求配置、验证后实施。

## 本仓库的运行范围

上述应用场景说明项目的产品方向。当前公开代码保留政务与企业页面、输入解析、通用规则计算、图表组件、本地 API，以及 CSV 摘要、SHA-256 和预测误差复算工具。仓库不附带案例数据、历史研究结果或来源报告，也未接入大语言模型、业务系统或自动派单。

网页按本次填写的数量进行条件试算；没有相应数据时会提示缺口，不显示原工作区的六个数据案例。Python 工具单独处理使用者在本地提供的文件，输出不自动接入网页。

## 本地运行

需要 Node.js 22.13 或更新版本。内置求解器可直接运行，启动服务无需安装第三方依赖。

```sh
git clone https://github.com/EthanLau1/Eclaireur.git
cd Eclaireur
npm start
```

打开 <http://127.0.0.1:8787>。直接用浏览器打开 `src/Eclaireur行动工作台.html` 也可离线运行通用计算。服务只监听本机地址；可通过 `ECLAIREUR_PORT` 环境变量调整端口。

Python 3.9 或更新版本可运行 `python3 prepare_data.py --help` 查看本地处理工具的参数。数据和生成结果应保存在本仓库之外。

## 数据使用与风险控制

项目在本地使用浙江、杭州相关数据开展分析与验证。数据用途、来源和计算结果需要按具体任务核对。

项目关注以下几类数据使用风险：

- **修订记录重复统计**：检查同一业务记录的多次更新，避免将历史修订直接累加为实际总量。
- **字段重复与解析错误**：核对重复列及其内容，避免字段覆盖或重复计入分析。
- **预测结果误用**：将模型结果与简单基线比较，检查误报、漏报和历史数据的可得时间。
- **跨表数据误判**：按时间和区域核对不同表格，识别相同记录被误当作独立来源的情况。
- **派生指标重复举证**：识别指标之间的计算关系，避免将原始指标和派生结果当作相互独立的证据。

在本地「AI 用数把关台」原型中，受控接口会对部分预设高风险操作返回拒绝结果，并记录判断依据、文件哈希及尚待核实的信息。该机制的作用范围限于经过受控接口的请求。

本地原型已对五组数据场景运行 12 项预设回归用例，结果全部符合预期。对未见数据和新任务的适用性仍需进一步验证。

GitHub 仓库提供 Eclaireur 的前后端技术代码和测试。数据使用应遵循具体来源的授权范围和适用条款。

## 使用与权利

本仓库包含 Eclaireur 的前后端代码、运行方式、必要的技术说明。为遵循数据授权、隐私保护与合规使用要求，仓库不提供原始数据、业务数据、研究结论文件或相关报告。

实际使用时，请在取得合法授权后，于本地配置所需数据，并遵守适用的法律法规及数据使用约定。

## 团队与贡献者

| 贡献者 | 角色 |
| --- | --- |
| Ethan 意粉 | Creator |

## 技术进展与现有局限

业务记录和约束求解已有可运行的本地实现，多源情报和领先信号验证仍处于早期阶段。

### 批量分析与协作工作台

工作台支持本地上传 CSV、字段映射、后台批量导入、重复记录识别、中断恢复、增量目录监听，以及趋势和突变分析、图表与原始行证据追溯。预警策略可设置接收岗位、有效期和试运行状态，并对重复提醒进行控制。决策模块支持资源约束、版本回执及配置授权后的部门消息交互。

这些能力目前为本地原型。数据期间是否完整需要由使用者复核。2026 年 12 月 10 日的独立验收发现，部分日数据可能被误作完整日数据产生异常判断，正式预警未通过。影子回放的行动时点也未赶上该次约定的截止时间。尚未证明真实业务中的预测优势、预警成效或成本收益。

启动服务后，从首页选择“批量数据分析”可打开工作台。上传的数据、接收目录、任务记录和本地数据库保存在本机运行目录。项目源码不附带验收数据。

| 技术领域 | 已实现 | 仍存在的差距 |
| --- | --- | --- |
| **业务建模与执行** | 定义业务对象及其依赖关系，使用本地 SQLite 保存决策版本。支持录入岗位回执、变更后重算及登记实际结果。 | 回执由本机操作者录入，尚未接入真实部门身份、审批流程或外部业务系统。 |
| **约束优化** | 联合考虑需求、库存、物料、产能、预算和交期，比较不同方案。支持内置求解器和可选的 OR-Tools。 | 求解模型限于单对象、两期、单类内部资源。多工厂、多物料和跨批次联合优化仍需扩展。 |
| **多源情报** | 按共同时间配对筛查候选异常、背离和滞后关系。支持本地增量提交、目录监听、提醒去重和 SQLite 状态恢复。 | 尚缺跨表实体消歧和持续外部采集。监测仍依赖本地提交或目录中的文件，部分期间的完整性判断存在已知缺陷。 |
| **领先信号验证** | 支持历史时间回放、滚动预测及多源组合与简单基线的比较。有完整时间戳的回放会检查数据在判断时点是否已可得。 | 验证主要采用合成数据。仍需以真实数据开展独立时间盲测并检验因果假设，才能判断是否有稳定的领先优势。 |

### 历史验收记录与边界（仅适用于当时版本）

本地完整版审计约用时 5 分钟，20 项自动化测试全部通过。两个本机服务返回相同构建号 `618298aee3353a10`，七份来源文件的哈希检查均通过。GitHub 公开代码版另行运行 19 项自动化测试，全部通过。两套验收分别对应各自的版本和数据范围。

本次沿用此前报告中的六案例三种屏宽、在线与离线浏览器验收，以及手动粘贴三张合成表的记录。这两项未重新执行。真实业务中的预测优势与成本收益仍待验证。

# Eclaireur (English)

Eclaireur is a decision support prototype for **organizations that collect operational data over time, want to identify patterns in past changes, and can act on those patterns in advance**.

The project grew out of a question posed during an AI data competition in Hangzhou. If changes in water quality upstream consistently precede anomalies downstream, could monitoring teams receive enough advance warning to arrange sampling in time? Answering that question requires checking whether the pattern recurs in new data and subtracting the time needed for data reporting and staff response.

**The goal** is to identify candidate patterns in historical records and test them against subsequent data. Eclaireur aims to help the people responsible decide when to review a situation and how to allocate resources, then track the effects of their actions.

**Current status** — Eclaireur is a research prototype that runs locally. It can import CSV files in batches, detect trends and abrupt changes, and screen for lead–lag relationships between indicators. It supports historical replay, early warnings, and acknowledgments from designated staff. It has yet to demonstrate that it can reliably predict real-world operational risks, identify causal relationships, or reduce costs. Validation in production environments at government agencies and large enterprises is still pending.

[Technical limits and roadmap](#technical-limits-and-roadmap) · [Comparison with selected tools](#comparison-with-selected-tools) · [Running locally](#running-locally)

## Proposed use case 1 · Public education planning

Governments could use data on births, migration, and current school enrollment to anticipate demand for school places over the next few years.

Demand for places in primary, junior secondary, and senior secondary schools often peaks in different years. Several departments need to work together to decide how to schedule school construction, deploy teachers, and allocate public funds to meet peak demand while avoiding empty school buildings once demand subsides.

The following proposed workflow has yet to be tested in school planning. Departments could combine existing enrollment forecasts, school construction plans, and budgets to flag potential shortages or excess capacity early and inform decisions across departments.

- **Education departments** could plan how to allocate school places, deploy teachers, and reuse buildings across different levels of education.
- **Construction departments** could use projected demand to assess how large schools should be, when construction should begin, and when the buildings should be ready for handover.
- **Finance departments** could compare the costs of new construction, renovation, and resource sharing to plan public spending.

Early warnings could help departments plan together for actual future needs, avoid duplicating construction projects, and reduce waste.

## Proposed use case 2 · Coordinating production and sales

Manufacturers could use historical sales, market trends, current inventory, and production capacity to anticipate supply and demand in the period ahead.

If market demand keeps rising and production capacity, raw material supplies, or inventory cannot keep pace, manufacturers may face delivery delays, last-minute purchases, and higher production costs.

In this proposed scenario, which has yet to be implemented and tested in practice, the system would flag potential gaps between supply and demand and other operational risks to help departments decide what to do next.

- **Sales teams** could confirm customer requirements, order quantities, and delivery dates in advance.
- **Production teams** could assess available capacity and adjust production schedules and staffing accordingly.
- **Procurement teams** could check raw material stocks, supplier lead times, and purchasing costs in advance.
- **Finance teams** could arrange funding ahead of time based on purchasing and production plans and assess how changes in costs would affect profits.

Early warnings could help teams coordinate their preparations and reduce the operational risks associated with last-minute purchases, excess inventory, and delayed orders.

## Technical limits and roadmap

P0 prioritizes the scope of analysis and the reliability of results. P1 focuses on whether alerts lead to effective action. All acceptance criteria in the last column are for future work.

| Area | Current capabilities and limitations | Acceptance criteria for the next step |
| --- | --- | --- |
| P0 · Data scale | Supports incremental imports. Each CSV file is limited to 512 MiB. Batch analysis retains overall statistics but creates separate groups only for the 12 entities with the most records. Some aggregations run in memory. Distributed computing has yet to be implemented. | Partition the data and run computations across all entities. Check incremental results against a full recomputation. Publish the data volume, runtime, peak memory usage, and results of recovery tests after failures. |
| P0 · Pattern discovery | Screens for trends, abrupt changes, and lagged relationships within predefined sets of indicators and time windows. It cannot automatically discover patterns of arbitrary complexity. | Expand entity matching across tables and searches across multiple time scales. For each candidate pattern, report where it applies, the total number of independent events, the number of recurrences, and counterexamples. |
| P0 · Pattern validation | Supports historical replay, holdout testing, and comparisons with simple baselines. Some checks for daily data coverage are flawed. Large numbers of searches can also yield chance matches. | First correct the misclassification of days with incomplete data. Distinguish when events occurred, when source data was synchronized, and when the system wrote the data. Run rolling replays using only the data available at each point in time. Control false positives from multiple testing. Compare false positives, false negatives, and costs on subsequent data excluded from screening. |
| P1 · Recommended actions | Users can configure recipient roles, alert validity periods, and acknowledgments. The lag between indicators may differ from the time actually available to prepare. | Record delivery times, action deadlines, and handling times. Count how often there was enough time to act. Have the people responsible for each role confirm the available actions and resource constraints. |
| P1 · Impact of actions | Records acknowledgments and compares some resource allocation options. Real-world evidence of net benefits from taking action is still lacking. | Record whether each action was taken and what followed. Use comparable controls or phased pilots to estimate losses avoided. Subtract the costs of execution, false alarms, and running the system. Report uncertainty. |

For example, suppose an upstream indicator changes 24 hours before a downstream anomaly, but the data arrives 20 hours late and preparing for sampling requires 6 hours. Even with immediate notification, the team would be ready 2 hours too late. This signal should not count as an actionable early warning.

## Comparison with selected tools

This comparison draws on each tool’s official documentation to examine specific capabilities. No performance tests were run on a common dataset. The tools cover different stages of the workflow, so there is no overall ranking.

| Tool | Capabilities to learn from | Gaps in Eclaireur |
| --- | --- | --- |
| [Apache Spark Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html) | Distributed incremental computation, checkpointing, and failure recovery | Eclaireur relies mainly on single-machine jobs and SQLite. Computation and recovery across nodes remain unverified. |
| [tsfresh](https://tsfresh.readthedocs.io/en/latest/text/feature_filtering.html) | Significance testing for time series features and control of false discoveries across multiple tests | Batch screening lacks equivalent statistical controls. The more candidates are screened, the greater the concern about chance matches. |
| [DoWhy](https://www.pywhy.org/dowhy/main/user_guide/causal_tasks/estimating_causal_effects/index.html) | Making causal assumptions explicit, identifying and estimating the effects of interventions, and attempting to refute the estimates | The lagged relationships and forecast comparisons currently available cannot establish that taking a particular action would change the outcome. |
| [Palantir Foundry Actions](https://www.palantir.com/docs/foundry/action-types/overview/) | Using controlled actions to modify business objects and their relationships and trigger downstream workflows | Local messages and acknowledgments for designated roles have yet to be integrated with an organization’s identity management, approval workflows, or operational systems. Their effectiveness in production is unknown. |

## Technical architecture

Eclaireur uses a lightweight web architecture that combines data analysis, backtesting, rule evaluation, and data visualization. The workflow covers data processing, trend analysis, early warnings, and recommendations for action.

### 1. Frontend and data visualization

- **HTML5, CSS3, and JavaScript** power the interactive interfaces for government and enterprise users.
- **SVG** renders line charts for trends, bar charts, and charts comparing data.
- **Responsive design** supports access from computers, tablets, and phones.

### 2. Backend and data processing

- **Node.js** provides backend services and handles user input, data queries, and analysis requests.
- **Python** processes raw data, reruns calculations on historical data, performs statistical analysis, and generates data for display.
- **A REST API and JSON** enable the frontend and backend to exchange data.

### 3. Data analysis and early warnings

- **Time series analysis** examines how historical data changes over time.
- **Backtesting** compares past forecasts with actual outcomes to assess forecast errors.
- **Scenario analysis** projects possible changes under different assumptions about supply and demand, inventory, production capacity, and resource allocation.
- **The rules engine** uses analytical results and business rules to flag risks, recommend next steps, and identify which departments or roles need to coordinate.

### 4. Data security and deployment

- **SHA-256** verifies data file integrity and confirms which version of the data an analysis used.
- **Local operation** allows users to start the service locally and work offline.
- **Data lineage** shows the basis for the analysis, the data sources, and the conditions under which calculations were performed so users can verify the results.

### 5. Planned AI extensions and local deployment recommendations

Future plans include integrating local large language models and AI agents to support questions in natural language, cross-departmental data analysis, proactive risk alerts, and suggestions for tasks that require coordination. Plans also include testing these capabilities in the internal environments of government agencies and enterprises.

**Government agencies and enterprises should prioritize local deployment or deployment in a dedicated internal environment.** Depending on operational and security requirements, run model inference, data storage, and analysis on the organization’s own servers, on its internal network, or in a controlled private cloud. This helps reduce external transfers of sensitive data. Clearly define who can access the data and how they may use it.

Local deployment requires supporting data security and governance measures. We recommend putting each of the following in place before operational use.

- **Data authorization and classification** — Document data sources, intended uses, and the scope of authorization. Set handling and sharing rules according to sensitivity levels.
- **Authentication and access control** — Grant only the permissions needed for each department, role, and responsibility. Confirm which data may be accessed before conducting cross-departmental analysis.
- **Data masking and protection in transit** — Mask personal information, trade secrets, and other sensitive content as needed. Configure encryption in transit and at rest, along with key management, to suit the deployment environment.
- **Limits on model and agent actions** — Restrict tool calls, external network access, and data exports. Require authorized personnel to review and confirm important decisions involving funds, procurement, resource allocation, or similar matters.
- **Audit logging and operations** — Log data access, model calls, and key operations. Protect and mask logs as needed. Establish procedures for backup and recovery, security updates, and incident response.
- **Data retention and deletion** — Define retention periods and deletion procedures for inputs, analysis results, logs, and backups. Avoid long-term retention without a clear purpose.

Local deployment gives organizations more direct control over their data and systems. They still need to manage security, assess risks, and meet compliance requirements in the context of their operations. These are deployment recommendations and directions for future development. Each organization should configure and validate the measures against its own policies and applicable requirements before putting them into practice.

## What runs in this repository

The use cases above illustrate the intended direction of the product. The public code currently includes the government and enterprise pages, input parsing, general-purpose rule evaluation, chart components, a local API, and tools for generating CSV summaries, computing SHA-256 hashes, and recalculating forecast errors. The repository excludes case data, past research results, and source reports. It has no integration with large language models, operational systems, or automated task dispatch.

The web interface runs what-if calculations using the quantities entered for the current scenario. It flags missing data and does not display the six data-driven examples from the original workspace. The Python tools process user-supplied local files separately. Their output does not automatically feed into the web interface.

## Running locally

Node.js 22.13 or later is required. The built-in solver is ready to use. Starting the service requires no third-party dependencies.

```sh
git clone https://github.com/EthanLau1/Eclaireur.git
cd Eclaireur
npm start
```

Open <http://127.0.0.1:8787>. You can also run general calculations offline by opening `src/Eclaireur行动工作台.html` directly in a browser. The service listens only on the local loopback address. To change the port, set the `ECLAIREUR_PORT` environment variable.

With Python 3.9 or later, run `python3 prepare_data.py --help` to view the options for the local processing tool. Keep data and generated results outside this repository.

## Data use and risk management

The project uses data relating to Zhejiang and Hangzhou for local analysis and validation. The intended use, sources, and calculation results need to be checked for each task.

The project focuses on the following risks in data use.

- **Double-counting revisions** — Check for multiple updates to the same business record so that earlier revisions are not added together and treated as actual totals.
- **Duplicate fields and parsing errors** — Check duplicate columns and their contents to prevent fields from being overwritten or counted more than once in an analysis.
- **Misuse of forecasts** — Compare model results with simple baselines. Check for false positives and false negatives, and verify when historical data became available.
- **Misinterpreting data across tables** — Cross-check tables by time and region to identify cases where copies of the same record have been mistaken for independent sources.
- **Counting derived indicators as separate evidence** — Identify how indicators are calculated from one another so that original indicators and their derivatives are not treated as independent evidence.

In the local “AI 用数把关台” (AI Data Use Review Console) prototype, a controlled interface denies certain predefined high-risk operations and records the grounds for each decision, file hashes, and information still awaiting verification. This mechanism applies only to requests routed through that interface.

The local prototype ran 12 predefined regression tests across five groups of data scenarios. All results matched expectations. Applicability to unseen data and new tasks still requires further validation.

The GitHub repository provides Eclaireur’s frontend and backend code and tests. Data use should comply with the scope of authorization and applicable terms for each source.

## Use and rights

This repository contains Eclaireur’s frontend and backend code, instructions for running it, and essential technical documentation. To meet requirements for data authorization, privacy protection, and compliant use, the repository excludes raw data, operational data, files containing research findings, and related reports.

Before using the software, obtain the necessary legal authorization, then configure the required data locally. Follow applicable laws, regulations, and data use agreements.

## Team and contributors

| Contributor | Role |
| --- | --- |
| Ethan 意粉 | Creator |

## Technical progress and current limitations

Business record management and constraint solving have working local implementations. Multi-source intelligence and the validation of leading signals are still at an early stage.

### Batch analysis and collaboration workbench

The workbench supports local CSV uploads, field mapping, background batch imports, duplicate record detection, recovery after interruptions, and directory monitoring for incremental imports. It can analyze trends and abrupt changes, display charts, and trace findings back to the original data rows. Alert policies let users specify recipient roles, validity periods, and trial mode, and control duplicate notifications. The decision module supports resource constraints, acknowledgments tied to specific versions, and messaging between departments once permissions are configured.

These capabilities are currently available in a local prototype. Users need to check whether the data covers each period in full. Independent acceptance testing on December 10, 2026, found that the system could treat partial days as full days when detecting anomalies. The alerting system failed acceptance testing for live use. In the shadow replay, the time identified for taking action also fell after the deadline agreed for that test. Real-world improvements in forecasting, the effectiveness of early warnings, and the balance of costs and benefits remain unproven.

After starting the service, select “批量数据分析” (Batch Data Analysis) on the home page to open the workbench. Uploaded data, the incoming files directory, task records, and the local database are stored in the local runtime directory. The project source code does not include the acceptance test data.

| Technical area | Implemented capabilities | Remaining gaps |
| --- | --- | --- |
| **Business modeling and execution** | Defines business objects and their dependencies and stores decision versions in a local SQLite database. Users can enter acknowledgments for designated roles, rerun calculations after changes, and record actual outcomes. | A local operator enters acknowledgments. The system has yet to integrate with actual departmental identities, approval workflows, or external operational systems. |
| **Constraint optimization** | Compares alternatives by considering demand, inventory, materials, capacity, budgets, and delivery deadlines together. Supports the built-in solver and, optionally, OR-Tools. | The model is limited to one entity, two periods, and one type of internal resource. Joint optimization across multiple factories, materials, and batches requires further development. |
| **Multi-source intelligence** | Pairs observations by shared timestamps to screen for potential anomalies, divergences, and lagged relationships. Supports incremental local submissions, directory monitoring, alert deduplication, and state recovery from SQLite. | Entity disambiguation across tables and continuous collection from external sources are still missing. Monitoring still relies on local submissions or files in a directory. Completeness checks for some periods have known defects. |
| **Validation of leading signals** | Supports historical replay, rolling forecasts, and comparisons between signals combined from multiple sources and simple baselines. When timestamps are complete, replay checks whether the data was available at the time of each decision. | Validation has relied mainly on synthetic data. Determining whether the signals consistently provide advance notice requires independent blind testing on held-out time periods using real data, along with testing of causal assumptions. |

### Historical acceptance tests and their scope (only for the versions tested at the time)

The audit of the full local version took about 5 minutes. All 20 automated tests passed. Two local services returned the same build ID, `618298aee3353a10`, and all seven source files passed hash verification. The public GitHub version was tested separately and passed all 19 automated tests. Each set of results applies only to the version and data covered by that assessment.

This assessment carried forward two records from an earlier report. One covered online and offline browser acceptance tests for six cases at three screen widths. The other covered manually pasting three synthetic tables. Neither exercise was repeated. Forecasting advantages and the balance of costs and benefits in real-world operations still need to be verified.
