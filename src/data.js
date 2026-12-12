/* ============ 模拟数据仓库 ============ */
const DB = {
  /* ---------- S01 算力资源 ---------- */
  clusters: [
    {id:'cls-hz-01',name:'杭州·异构集群A',region:'华东-杭州',status:'healthy',gpu:'H20 ×64',npu:'昆仑芯×32',used:0.82,cpu:'1024C',mem:'8TB',nodeCount:16,pool:'生产资源池',power:412.6},
    {id:'cls-bj-01',name:'北京·异构集群B',region:'华北-北京',status:'healthy',gpu:'H20 ×32',npu:'昆仑芯×0',used:0.64,cpu:'512C',mem:'4TB',nodeCount:8,pool:'生产资源池',power:198.4},
    {id:'cls-gz-01',name:'广州·推理集群C',region:'华南-广州',status:'warn',gpu:'A800 ×48',npu:'昆仑芯×16',used:0.95,cpu:'768C',mem:'6TB',nodeCount:12,pool:'共享资源池',power:356.2},
    {id:'cls-hz-02',name:'杭州·专属集群D',region:'华东-杭州',status:'healthy',gpu:'H20 ×16',npu:'昆仑芯×0',used:0.38,cpu:'256C',mem:'2TB',nodeCount:4,pool:'专属资源池',power:96.8}
  ],
  pools: [
    {id:'pool-prod',name:'生产资源池',type:'共享',cluster:'杭州·异构集群A / 北京·异构集群B',total:'96 卡',used:'74 卡',avail:'22 卡',tenant:'多租户共享',sla:'99.9%'},
    {id:'pool-share',name:'共享资源池',type:'共享',cluster:'广州·推理集群C',total:'64 卡',used:'61 卡',avail:'3 卡',tenant:'多租户共享',sla:'99.5%'},
    {id:'pool-excl',name:'专属资源池',type:'专属',cluster:'杭州·专属集群D',total:'16 卡',used:'6 卡',avail:'10 卡',tenant:'国信证券',sla:'99.95%'}
  ],
  nodes: [
    {id:'node-hz-01',name:'hz-a-node-01',cluster:'杭州·异构集群A',chip:'H20 ×8',vram:'96GB×8',status:'busy',gpuUtil:0.91,vramUtil:0.84,temp:71,tenant:'百舸自营',deploy:'deepseek-v3-671b'},
    {id:'node-hz-02',name:'hz-a-node-02',cluster:'杭州·异构集群A',chip:'H20 ×8',vram:'96GB×8',status:'busy',gpuUtil:0.78,vramUtil:0.72,temp:66,tenant:'百舸自营',deploy:'qwen3-72b'},
    {id:'node-hz-03',name:'hz-a-node-03',cluster:'杭州·异构集群A',chip:'H20 ×8',vram:'96GB×8',status:'idle',gpuUtil:0.12,vramUtil:0.18,temp:48,tenant:'-',deploy:'-'},
    {id:'node-bj-01',name:'bj-b-node-01',cluster:'北京·异构集群B',chip:'H20 ×8',vram:'96GB×8',status:'busy',gpuUtil:0.66,vramUtil:0.59,temp:62,tenant:'百舸自营',deploy:'qwen3-32b'},
    {id:'node-gz-01',name:'gz-c-node-01',cluster:'广州·推理集群C',chip:'A800 ×8',vram:'80GB×8',status:'busy',gpuUtil:0.97,vramUtil:0.93,temp:82,tenant:'多租户',deploy:'bge-m3 / qwen3-14b'},
    {id:'node-gz-02',name:'gz-c-node-02',cluster:'广州·推理集群C',chip:'A800 ×8',vram:'80GB×8',status:'error',gpuUtil:0.0,vramUtil:0.0,temp:41,tenant:'-',deploy:'节点异常'}
  ],

  /* ---------- S02 模型工厂 ---------- */
  models: [
    {id:'m-ds-v3',name:'DeepSeek-V3',ver:'v3.2',vendor:'DeepSeek',source:'开源',arch:'MoE',params:'671B',ctx:'128K',quant:'FP8',modal:'文本',tokenizer:'deepseek-v3',status:'deployed',license:'MIT',tags:['通用','推理','代码'],deploys:2,eval:{ttft:0.42,tps:38.6,score:87.4}},
    {id:'m-qw3-72',name:'Qwen3-72B',ver:'v3.0',vendor:'通义千问',source:'开源',arch:'Dense',params:'72B',ctx:'128K',quant:'BF16',modal:'文本',tokenizer:'qwen3',status:'deployed',license:'Apache-2.0',tags:['通用','中文'],deploys:2,eval:{ttft:0.28,tps:52.1,score:84.1}},
    {id:'m-qw3-32',name:'Qwen3-32B',ver:'v3.0',vendor:'通义千问',source:'开源',arch:'Dense',params:'32B',ctx:'128K',quant:'BF16',modal:'文本',tokenizer:'qwen3',status:'deployed',license:'Apache-2.0',tags:['通用','低成本'],deploys:1,eval:{ttft:0.19,tps:74.3,score:79.6}},
    {id:'m-qw3-14',name:'Qwen3-14B',ver:'v3.0',vendor:'通义千问',source:'开源',arch:'Dense',params:'14B',ctx:'32K',quant:'INT8',modal:'文本',tokenizer:'qwen3',status:'deployed',license:'Apache-2.0',tags:['轻量','高吞吐'],deploys:1,eval:{ttft:0.12,tps:118.5,score:73.2}},
    {id:'m-bge-m3',name:'BGE-M3',ver:'v1.5',vendor:'智源',source:'开源',arch:'Encoder',params:'568M',ctx:'8K',quant:'FP16',modal:'向量',tokenizer:'bge',status:'deployed',license:'MIT',tags:['Embedding','RAG'],deploys:1,eval:{ttft:0.03,tps:2100,score:81.0}},
    {id:'m-qw-vl',name:'Qwen3-VL-72B',ver:'v1.0',vendor:'通义千问',source:'开源',arch:'MoE',params:'72B',ctx:'32K',quant:'BF16',modal:'多模态',tokenizer:'qwen3-vl',status:'verified',license:'Apache-2.0',tags:['视觉','多模态'],deploys:0,eval:{ttft:0.61,tps:24.8,score:82.7}},
    {id:'m-ll-70',name:'Llama-3.3-70B',ver:'v3.3',vendor:'Meta',source:'开源',arch:'Dense',params:'70B',ctx:'128K',quant:'BF16',modal:'文本',tokenizer:'llama3',status:'draft',license:'Llama License',tags:['通用','英文'],deploys:0,eval:null}
  ],
  deployments: [
    {id:'dep-001',model:'DeepSeek-V3',ver:'v3.2',engine:'vLLM 0.7.3',cluster:'杭州·异构集群A',node:'hz-a-node-01',gpu:'H20 ×8',tp:8,pp:1,quant:'FP8',replicas:2,status:'running',created:'2026-11-18 10:22',endpoint:'ep-ds-v3-hz',owner:'百舸自营'},
    {id:'dep-002',model:'Qwen3-72B',ver:'v3.0',engine:'vLLM 0.7.3',cluster:'杭州·异构集群A',node:'hz-a-node-02',gpu:'H20 ×8',tp:8,pp:1,quant:'BF16',replicas:2,status:'running',created:'2026-11-20 14:05',endpoint:'ep-qw3-72-hz',owner:'百舸自营'},
    {id:'dep-003',model:'Qwen3-32B',ver:'v3.0',engine:'SGLang 0.4',cluster:'北京·异构集群B',node:'bj-b-node-01',gpu:'H20 ×8',tp:4,pp:1,quant:'BF16',replicas:1,status:'running',created:'2026-11-25 09:30',endpoint:'ep-qw3-32-bj',owner:'百舸自营'},
    {id:'dep-004',model:'Qwen3-14B',ver:'v3.0',engine:'vLLM 0.7.3',cluster:'广州·推理集群C',node:'gz-c-node-01',gpu:'A800 ×4',tp:2,pp:1,quant:'INT8',replicas:3,status:'running',created:'2026-12-02 16:48',endpoint:'ep-qw3-14-gz',owner:'百舸自营'},
    {id:'dep-005',model:'BGE-M3',ver:'v1.5',engine:'TEI 1.4',cluster:'广州·推理集群C',node:'gz-c-node-01',gpu:'A800 ×1',tp:1,pp:1,quant:'FP16',replicas:2,status:'running',created:'2026-12-03 11:12',endpoint:'ep-bge-gz',owner:'百舸自营'},
    {id:'dep-006',model:'Qwen3-VL-72B',ver:'v1.0',engine:'vLLM 0.7.3',cluster:'杭州·专属集群D',node:'-',gpu:'H20 ×8',tp:8,pp:1,quant:'BF16',replicas:1,status:'deploying',created:'2026-12-12 17:40',endpoint:'-',owner:'国信证券'}
  ],
  endpoints: [
    {id:'ep-ds-v3-hz',name:'deepseek-v3-hz',model:'DeepSeek-V3',ver:'v3.2',url:'https://infer-hz.baige.internal/v1/ep-ds-v3-hz',protocol:'OpenAI-compatible',status:'healthy',qps:38,maxQps:60,ttft:0.42,tps:38.6,p95:2.18,errRate:0.12,pool:'生产资源池',products:['百舸旗舰推理 Token'],published:true},
    {id:'ep-qw3-72-hz',name:'qwen3-72b-hz',model:'Qwen3-72B',ver:'v3.0',url:'https://infer-hz.baige.internal/v1/ep-qw3-72-hz',protocol:'OpenAI-compatible',status:'healthy',qps:52,maxQps:80,ttft:0.28,tps:52.1,p95:1.64,errRate:0.08,pool:'生产资源池',products:['百舸通用 Token','百舸高性能 Token'],published:true},
    {id:'ep-qw3-32-bj',name:'qwen3-32b-bj',model:'Qwen3-32B',ver:'v3.0',url:'https://infer-bj.baige.internal/v1/ep-qw3-32-bj',protocol:'OpenAI-compatible',status:'healthy',qps:26,maxQps:40,ttft:0.19,tps:74.3,p95:1.12,errRate:0.05,pool:'生产资源池',products:['百舸通用 Token'],published:true},
    {id:'ep-qw3-14-gz',name:'qwen3-14b-gz',model:'Qwen3-14B',ver:'v3.0',url:'https://infer-gz.baige.internal/v1/ep-qw3-14-gz',protocol:'OpenAI-compatible',status:'degraded',qps:88,maxQps:90,ttft:0.35,tps:118.5,p95:3.42,errRate:1.86,pool:'共享资源池',products:['百舸批量 Token'],published:true},
    {id:'ep-bge-gz',name:'bge-m3-gz',model:'BGE-M3',ver:'v1.5',url:'https://infer-gz.baige.internal/v1/ep-bge-gz',protocol:'OpenAI-compatible',status:'healthy',qps:120,maxQps:200,ttft:0.03,tps:2100,p95:0.21,errRate:0.02,pool:'共享资源池',products:['百舸向量 Token'],published:true}
  ],
  evals: [
    {id:'ev-01',model:'DeepSeek-V3',ver:'v3.2',type:'性能压测',concurrency:64,inLen:'2K',outLen:'1K',ttft:0.42,tps:38.6,throughput:2470,err:0.12,cost:'¥2.18 / 百万Token',date:'2026-11-19',result:'pass'},
    {id:'ev-02',model:'Qwen3-72B',ver:'v3.0',type:'性能压测',concurrency:64,inLen:'2K',outLen:'1K',ttft:0.28,tps:52.1,throughput:3334,err:0.08,cost:'¥1.42 / 百万Token',date:'2026-11-21',result:'pass'},
    {id:'ev-03',model:'Qwen3-32B',ver:'v3.0',type:'质量评测',concurrency:32,inLen:'4K',outLen:'2K',ttft:0.19,tps:74.3,throughput:2378,err:0.05,cost:'¥0.86 / 百万Token',date:'2026-11-26',result:'pass'},
    {id:'ev-04',model:'Qwen3-14B',ver:'v3.0',type:'性能压测',concurrency:128,inLen:'1K',outLen:'512',ttft:0.12,tps:118.5,throughput:15168,err:0.31,cost:'¥0.41 / 百万Token',date:'2026-12-03',result:'pass'},
    {id:'ev-05',model:'Qwen3-VL-72B',ver:'v1.0',type:'上架准入',concurrency:16,inLen:'8K',outLen:'1K',ttft:0.61,tps:24.8,throughput:397,err:0.42,cost:'¥3.05 / 百万Token',date:'2026-12-10',result:'review'}
  ],

  /* ---------- S03 Token 生产 ---------- */
  requests: [
    {id:'req-8f3a21',time:'19:12:04',tenant:'国信证券',project:'智能投研',key:'sk-****a91c',product:'百舸旗舰推理 Token',model:'DeepSeek-V3',ep:'ep-ds-v3-hz',in:1840,out:612,cached:0,latency:1.84,ttft:0.42,status:'success'},
    {id:'req-8f3a20',time:'19:12:03',tenant:'招商银行',project:'智能客服',key:'sk-****7b2e',product:'百舸通用 Token',model:'Qwen3-72B',ep:'ep-qw3-72-hz',in:920,out:348,cached:256,latency:0.96,ttft:0.27,status:'success'},
    {id:'req-8f3a1f',time:'19:11:58',tenant:'国家电网',project:'设备巡检助手',key:'sk-****c4d1',product:'百舸通用 Token',model:'Qwen3-32B',ep:'ep-qw3-32-bj',in:2410,out:1205,cached:0,latency:2.31,ttft:0.19,status:'success'},
    {id:'req-8f3a1e',time:'19:11:55',tenant:'南方航空',project:'行程推荐',key:'sk-****3f08',product:'百舸高性能 Token',model:'Qwen3-72B',ep:'ep-qw3-72-hz',in:640,out:288,cached:128,latency:0.78,ttft:0.26,status:'success'},
    {id:'req-8f3a1d',time:'19:11:52',tenant:'国信证券',project:'智能投研',key:'sk-****a91c',product:'百舸旗舰推理 Token',model:'DeepSeek-V3',ep:'ep-ds-v3-hz',in:3120,out:0,cached:0,latency:30.02,ttft:'-',status:'timeout'},
    {id:'req-8f3a1c',time:'19:11:47',tenant:'长城汽车',project:'知识库问答',key:'sk-****9e7a',product:'百舸向量 Token',model:'BGE-M3',ep:'ep-bge-gz',in:512,out:0,cached:0,latency:0.08,ttft:'-',status:'success'},
    {id:'req-8f3a1b',time:'19:11:41',tenant:'批量任务',project:'舆情分析',key:'sk-****5c3b',product:'百舸批量 Token',model:'Qwen3-14B',ep:'ep-qw3-14-gz',in:1480,out:820,cached:0,latency:1.62,ttft:0.31,status:'failed'},
    {id:'req-8f3a1a',time:'19:11:36',tenant:'招商银行',project:'智能客服',key:'sk-****7b2e',product:'百舸通用 Token',model:'Qwen3-72B',ep:'ep-qw3-72-hz',in:1120,out:455,cached:320,latency:1.21,ttft:0.29,status:'success'}
  ],
  batches: [
    {id:'bat-20261212-01',name:'全网舆情情感分析-12月',tenant:'招商银行',product:'百舸批量 Token',model:'Qwen3-14B',total:1200000,done:842000,failed:3120,running:12000,priority:'高',status:'running',created:'2026-12-12 09:00',eta:'约 3 小时',cost:'¥1,840.20'},
    {id:'bat-20261211-04',name:'历史工单结构化抽取',tenant:'国家电网',product:'百舸批量 Token',model:'Qwen3-32B',total:860000,done:860000,failed:1240,running:0,priority:'中',status:'done',created:'2026-12-11 14:20',eta:'-',cost:'¥742.60'},
    {id:'bat-20261211-02',name:'研报摘要批量生成',tenant:'国信证券',product:'百舸旗舰推理 Token',model:'DeepSeek-V3',total:180000,done:164200,failed:860,running:14940,priority:'高',status:'running',created:'2026-12-11 20:05',eta:'约 1.5 小时',cost:'¥3,921.40'},
    {id:'bat-20261210-07',name:'多语种商品描述翻译',tenant:'长城汽车',product:'百舸批量 Token',model:'Qwen3-14B',total:2400000,done:0,failed:0,running:0,priority:'低',status:'queued',created:'2026-12-10 18:30',eta:'等待资源',cost:'-'},
    {id:'bat-20261209-03',name:'设备故障归因分析',tenant:'国家电网',product:'百舸通用 Token',model:'Qwen3-72B',total:320000,done:298100,failed:21900,running:0,priority:'中',status:'failed',created:'2026-12-09 11:15',eta:'-',cost:'¥1,205.80'}
  ],
  routes: [
    {id:'rt-01',name:'成本优先路由',scope:'百舸批量 Token',strategy:'成本优先',allowed:'Qwen3-14B / Qwen3-32B',fallback:'同商品内切换',state:'on',hit:'42.6%'},
    {id:'rt-02',name:'低延迟路由',scope:'百舸高性能 Token',strategy:'延迟优先',allowed:'Qwen3-72B @ 杭州',fallback:'北京实例',state:'on',hit:'21.3%'},
    {id:'rt-03',name:'专属资源亲和',scope:'百舸旗舰推理 Token',strategy:'指定资源池',allowed:'DeepSeek-V3 @ 生产资源池',fallback:'拒绝跨池切换',state:'on',hit:'28.1%'},
    {id:'rt-04',name:'向量服务路由',scope:'百舸向量 Token',strategy:'吞吐优先',allowed:'BGE-M3 @ 广州',fallback:'无',state:'on',hit:'8.0%'},
    {id:'rt-05',name:'闲时低价生产',scope:'离线批量任务',strategy:'闲时调度',allowed:'共享资源池空闲卡',fallback:'排队等待',state:'off',hit:'0%'}
  ],
  capacity: [
    {ep:'ep-ds-v3-hz',model:'DeepSeek-V3',pool:'生产资源池',total:2470,used:1810,reserved:200,avail:460,unit:'Tokens/s',util:0.73,ttft:0.42,online:'实时'},
    {ep:'ep-qw3-72-hz',model:'Qwen3-72B',pool:'生产资源池',total:3334,used:2400,reserved:300,avail:634,unit:'Tokens/s',util:0.72,ttft:0.28,online:'实时'},
    {ep:'ep-qw3-32-bj',model:'Qwen3-32B',pool:'生产资源池',total:2378,used:1120,reserved:0,avail:1258,unit:'Tokens/s',util:0.47,ttft:0.19,online:'实时'},
    {ep:'ep-qw3-14-gz',model:'Qwen3-14B',pool:'共享资源池',total:15168,used:14820,reserved:0,avail:348,unit:'Tokens/s',util:0.98,ttft:0.35,online:'实时+批量'},
    {ep:'ep-bge-gz',model:'BGE-M3',pool:'共享资源池',total:210000,used:84000,reserved:0,avail:126000,unit:'Tokens/s',util:0.40,ttft:0.03,online:'实时'}
  ],

  /* ---------- S04 商品与供应 ---------- */
  products: [
    {id:'sku-flagship',name:'百舸旗舰推理 Token',code:'baige-flagship',cat:'高质量',type:'在线推理',model:'DeepSeek-V3',ver:'v3.2',eps:['ep-ds-v3-hz'],ctx:'128K',maxOut:'8K',sla:'99.95%',pool:'生产资源池',inPrice:4.00,outPrice:12.00,cachedPrice:1.00,status:'on',supplier:'百舸自营',cap:2470,specs:['推理','代码','长文本','流式'],desc:'基于 DeepSeek-V3 的旗舰推理服务，适用于复杂分析、代码生成与深度推理场景。',sales:'¥1,284,600',hot:1},
    {id:'sku-general',name:'百舸通用 Token',code:'baige-general',cat:'通用',type:'在线推理',model:'Qwen3-72B / Qwen3-32B',ver:'v3.0',eps:['ep-qw3-72-hz','ep-qw3-32-bj'],ctx:'128K',maxOut:'8K',sla:'99.9%',pool:'生产资源池',inPrice:1.20,outPrice:3.60,cachedPrice:0.30,status:'on',supplier:'百舸自营',cap:5712,specs:['通用','中文','流式','工具调用'],desc:'面向企业日常文本处理的通用 Token 服务，兼顾质量与成本，支持自动模型路由。',sales:'¥962,340',hot:2},
    {id:'sku-perf',name:'百舸高性能 Token',code:'baige-perf',cat:'高性能',type:'在线推理',model:'Qwen3-72B',ver:'v3.0',eps:['ep-qw3-72-hz'],ctx:'128K',maxOut:'4K',sla:'99.95%',pool:'生产资源池',inPrice:1.80,outPrice:5.40,cachedPrice:0.45,status:'on',supplier:'百舸自营',cap:3334,specs:['低延迟','高吞吐','流式'],desc:'首 Token 延迟 < 300ms 的高性能服务，适用于实时对话、在线 Agent 等对时延敏感的场景。',sales:'¥548,920',hot:3},
    {id:'sku-batch',name:'百舸批量 Token',code:'baige-batch',cat:'批量',type:'批量推理',model:'Qwen3-14B',ver:'v3.0',eps:['ep-qw3-14-gz'],ctx:'32K',maxOut:'4K',sla:'99.5%',pool:'共享资源池',inPrice:0.40,outPrice:1.20,cachedPrice:0.10,status:'on',supplier:'百舸自营',cap:15168,specs:['异步','JSONL','断点续跑'],desc:'大规模异步批量推理，利用闲时算力降低成本，适用于数据处理、翻译、抽取等离线任务。',sales:'¥386,450',hot:4},
    {id:'sku-embed',name:'百舸向量 Token',code:'baige-embed',cat:'Embedding',type:'在线推理',model:'BGE-M3',ver:'v1.5',eps:['ep-bge-gz'],ctx:'8K',maxOut:'-',sla:'99.9%',pool:'共享资源池',inPrice:0.10,outPrice:0,cachedPrice:0,status:'on',supplier:'百舸自营',cap:210000,specs:['向量','RAG','1024维'],desc:'BGE-M3 向量生成服务，用于企业知识库检索、RAG 与语义搜索。',sales:'¥124,300',hot:5},
    {id:'sku-excl',name:'百舸专属 Token · 国信证券',code:'baige-exclusive-gx',cat:'专属',type:'专属服务',model:'DeepSeek-V3',ver:'v3.2',eps:['ep-ds-v3-hz'],ctx:'128K',maxOut:'8K',sla:'99.95%',pool:'专属资源池',inPrice:3.20,outPrice:9.60,cachedPrice:0.80,status:'on',supplier:'百舸自营',cap:1200,specs:['专属资源','数据隔离','私有化'],desc:'为国信证券定制的专属算力与模型服务，独立资源池、独立数据环境，签订 SLA 保障。',sales:'¥2,160,000',hot:0}
  ],
  packages: [
    {id:'pkg-1',name:'通用 Token 体验包',product:'百舸通用 Token',amount:'500 万 Token',price:'¥120',valid:'30 天',quota:'输入/输出通用',stock:999,sold:412},
    {id:'pkg-2',name:'通用 Token 季度包',product:'百舸通用 Token',amount:'2 亿 Token',price:'¥3,800',valid:'90 天',quota:'输入/输出通用',stock:999,sold:186},
    {id:'pkg-3',name:'旗舰推理 季度包',product:'百舸旗舰推理 Token',amount:'5,000 万 Token',price:'¥6,400',valid:'90 天',quota:'输入/输出通用',stock:50,sold:38},
    {id:'pkg-4',name:'批量生产 百万条包',product:'百舸批量 Token',amount:'1 亿 Token',price:'¥1,600',valid:'180 天',quota:'仅批量任务',stock:999,sold:94},
    {id:'pkg-5',name:'向量服务 年包',product:'百舸向量 Token',amount:'10 亿 Token',price:'¥7,200',valid:'365 天',quota:'仅 Embedding',stock:999,sold:61}
  ],

  /* ---------- S06 企业客户 ---------- */
  tenants: [
    {id:'t-gx',name:'国信证券',type:'证券',level:'战略客户',contact:'张明远',phone:'138****6621',status:'active',pool:'专属资源池',products:['百舸专属 Token · 国信证券','百舸向量 Token'],balance:'¥486,200',used:'¥2,160,000',keys:4,users:28,since:'2026-09',cert:'已认证'},
    {id:'t-cmb',name:'招商银行',type:'银行',level:'KA 客户',contact:'李思涵',phone:'139****2087',status:'active',pool:'生产资源池',products:['百舸通用 Token','百舸批量 Token'],balance:'¥132,540',used:'¥962,340',keys:6,users:41,since:'2026-10',cert:'已认证'},
    {id:'t-sgcc',name:'国家电网',type:'能源',level:'KA 客户',contact:'王建国',phone:'136****5512',status:'active',pool:'生产资源池',products:['百舸通用 Token','百舸批量 Token'],balance:'¥78,300',used:'¥618,420',keys:3,users:19,since:'2026-10',cert:'已认证'},
    {id:'t-csa',name:'南方航空',type:'航空',level:'标准客户',contact:'陈晓雯',phone:'137****9043',status:'active',pool:'生产资源池',products:['百舸高性能 Token'],balance:'¥24,860',used:'¥208,150',keys:2,users:11,since:'2026-11',cert:'已认证'},
    {id:'t-gwm',name:'长城汽车',type:'汽车',level:'标准客户',contact:'赵鹏飞',phone:'135****3318',status:'active',pool:'共享资源池',products:['百舸批量 Token','百舸向量 Token'],balance:'¥9,120',used:'¥124,300',keys:2,users:8,since:'2026-11',cert:'已认证'},
    {id:'t-zj',name:'浙江某市政务云',type:'政务',level:'KA 客户',contact:'孙志强',phone:'188****7745',status:'pending',pool:'-',products:[],balance:'¥0',used:'¥0',keys:0,users:0,since:'2026-12',cert:'待审核'}
  ],
  orders: [
    {id:'ORD-20261212-0091',tenant:'国信证券',product:'百舸专属 Token · 国信证券',type:'专属服务',amount:'2 亿 Token',price:'¥2,160,000',status:'active',created:'2026-12-01',expire:'2027-12-01',pay:'对公转账',contract:'HT-2026-GX-001'},
    {id:'ORD-20261210-0087',tenant:'招商银行',product:'通用 Token 季度包',type:'套餐',amount:'2 亿 Token',price:'¥3,800',status:'active',created:'2026-12-10',expire:'2027-03-10',pay:'线上支付',contract:'HT-2026-CMB-012'},
    {id:'ORD-20261209-0083',tenant:'国家电网',product:'百舸通用 Token',type:'按量',amount:'按实际用量',price:'¥1.2 / ¥3.6 每百万',status:'active',created:'2026-12-09',expire:'长期',pay:'对公转账',contract:'HT-2026-SGCC-004'},
    {id:'ORD-20261208-0079',tenant:'南方航空',product:'百舸高性能 Token',type:'按量',amount:'按实际用量',price:'¥1.8 / ¥5.4 每百万',status:'active',created:'2026-12-08',expire:'长期',pay:'线上支付',contract:'HT-2026-CSA-002'},
    {id:'ORD-20261211-0089',tenant:'长城汽车',product:'批量生产 百万条包',type:'套餐',amount:'1 亿 Token',price:'¥1,600',status:'pending',created:'2026-12-11',expire:'-',pay:'待支付',contract:'-'},
    {id:'ORD-20261205-0071',tenant:'招商银行',product:'通用 Token 体验包',type:'套餐',amount:'500 万 Token',price:'¥120',status:'expired',created:'2026-12-05',expire:'2026-12-12',pay:'线上支付',contract:'-'}
  ],
  apiKeys: [
    {id:'k1',name:'生产环境主密钥',key:'sk-baige-8f3a****a91c',project:'智能投研',product:'百舸专属 Token · 国信证券',rpm:600,tpm:2000000,quota:'无限制',used:'1.82 亿 Token',status:'on',created:'2026-09-12',expire:'2027-09-12',ip:'10.24.0.0/16'},
    {id:'k2',name:'投研 Agent 专用',key:'sk-baige-2c7e****d04b',project:'智能投研',product:'百舸专属 Token · 国信证券',rpm:300,tpm:1000000,quota:'5,000 万 Token',used:'3,120 万 Token',status:'on',created:'2026-10-08',expire:'2027-04-08',ip:'10.24.8.0/24'},
    {id:'k3',name:'知识库检索',key:'sk-baige-6b1d****7f32',project:'知识库问答',product:'百舸向量 Token',rpm:1200,tpm:5000000,quota:'10 亿 Token',used:'2.4 亿 Token',status:'on',created:'2026-10-20',expire:'2027-10-20',ip:'不限'},
    {id:'k4',name:'测试环境',key:'sk-baige-9a4f****1c68',project:'智能投研',product:'百舸专属 Token · 国信证券',rpm:60,tpm:100000,quota:'1,000 万 Token',used:'412 万 Token',status:'off',created:'2026-11-15',expire:'2026-12-31',ip:'192.168.1.0/24'}
  ],
  bills: [
    {id:'BILL-202611-GX',period:'2026-11',tenant:'国信证券',in:'8,420 万',out:'2,180 万',cached:'1,240 万',amount:'¥186,420.00',status:'paid',date:'2026-12-01',type:'月账单'},
    {id:'BILL-202612-GX',period:'2026-12（至今）',tenant:'国信证券',in:'4,180 万',out:'1,090 万',cached:'620 万',amount:'¥92,180.00',status:'unpaid',date:'-',type:'实时累计'},
    {id:'BILL-202611-CMB',period:'2026-11',tenant:'招商银行',in:'1.24 亿',out:'3,180 万',cached:'2,860 万',amount:'¥84,320.00',status:'paid',date:'2026-12-01',type:'月账单'},
    {id:'BILL-202611-SGCC',period:'2026-11',tenant:'国家电网',in:'6,820 万',out:'2,940 万',cached:'0',amount:'¥56,140.00',status:'paid',date:'2026-12-01',type:'月账单'}
  ],

  /* ---------- S07 运营 ---------- */
  alerts: [
    {id:'al-01',level:'err',title:'广州推理集群C 节点异常',detail:'gz-c-node-02 GPU 掉卡，节点已隔离',time:'19:04',target:'算力接入',status:'open'},
    {id:'al-02',level:'warn',title:'ep-qw3-14-gz 产能接近上限',detail:'利用率 98%，可售产能不足 400 Tokens/s',time:'18:52',target:'Token 生产',status:'open'},
    {id:'al-03',level:'warn',title:'长城汽车 账户余额不足',detail:'可用余额 ¥9,120，低于阈值 ¥10,000',time:'17:30',target:'企业客户',status:'open'},
    {id:'al-04',level:'info',title:'Qwen3-VL-72B 部署中',detail:'专属集群D 已分配 8 卡，预计 20 分钟完成',time:'17:40',target:'模型工厂',status:'ack'},
    {id:'al-05',level:'warn',title:'国信证券 批量任务超时率偏高',detail:'bat-20261211-02 失败率 0.48%',time:'16:12',target:'Token 生产',status:'ack'}
  ],
  auditLogs: [
    {time:'19:10:22',user:'张明远（国信证券）',action:'创建 API Key',target:'生产环境主密钥',ip:'10.24.3.18',result:'成功'},
    {time:'18:45:06',user:'运营-王芳',action:'商品价格调整',target:'百舸通用 Token 输出价 ¥3.6',ip:'10.0.1.24',result:'已审批'},
    {time:'17:40:12',user:'平台管理员',action:'模型部署',target:'Qwen3-VL-72B → 专属集群D',ip:'10.0.1.5',result:'进行中'},
    {time:'16:20:41',user:'李思涵（招商银行）',action:'提交批量任务',target:'全网舆情情感分析-12月',ip:'10.31.2.9',result:'成功'},
    {time:'15:02:33',user:'运营-王芳',action:'企业资质审核',target:'浙江某市政务云',ip:'10.0.1.24',result:'待处理'},
    {time:'14:11:08',user:'系统',action:'用量冲正',target:'req-8f3a1d 超时请求补记',ip:'-',result:'成功'}
  ]
};

/* ============ 工具函数 ============ */
const fmt = n => (n===null||n===undefined||n==='-')?'-':Number(n).toLocaleString('zh-CN');
const yuan = n => (n===null||n===undefined||n==='-')?'-':'¥'+Number(n).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const pct = n => (n===null||n===undefined)?'-':(n*100).toFixed(1)+'%';
const now = () => {const d=new Date();return d.toTimeString().slice(0,8)};

const statusTag = s => {
  const m = {
    healthy:['ok','运行中'],running:['brand','运行中'],busy:['brand','占用'],idle:['ghost','空闲'],
    error:['err','异常'],warn:['warn','告警'],degraded:['warn','降级'],deploying:['info','部署中'],
    success:['ok','成功'],failed:['err','失败'],timeout:['warn','超时'],done:['ok','已完成'],queued:['ghost','排队中'],
    on:['ok','已上架'],off:['ghost','已停售'],active:['ok','生效中'],pending:['warn','待处理'],expired:['ghost','已过期'],
    paid:['ok','已支付'],unpaid:['warn','待支付'],pass:['ok','通过'],review:['warn','待复核'],
    deployed:['ok','已部署'],verified:['info','已验证'],draft:['ghost','草稿'],open:['err','未处理'],ack:['ghost','已确认'],
    web:['ghost','草稿']
  };
  const v = m[s] || ['',s];
  return `<span class="tag ${v[0]}"><i class="dot"></i>${v[1]}</span>`;
};
const levelTag = l => ({战略客户:'brand',['KA 客户']:'info',标准客户:'ghost'}[l] || 'ghost');
const priTag = p => ({高:'err',中:'warn',低:'ghost'}[p] || 'ghost');
const sevTag = l => ({err:['err','严重'],warn:['warn','警告'],info:['info','提示']}[l] || ['ghost',l]);

/* 复制到剪贴板 */
function copyText(t){
  if(navigator.clipboard){navigator.clipboard.writeText(t).then(()=>toast('已复制到剪贴板','ok'),()=>toast('复制失败','err'))}
  else{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast('已复制到剪贴板','ok')}
}

/* ============ SVG 图表 ============ */
function lineChart(data, labels, opt={}){
  const W=opt.w||640,H=opt.h||200,pad={l:44,r:12,t:14,b:26};
  const iw=W-pad.l-pad.r, ih=H-pad.t-pad.b;
  labels = alignLabels(labels, data.length);
  const max=Math.max(...data)*1.12, min=0;
  const pts=data.map((v,i)=>[pad.l+i*(iw/(data.length-1)), pad.t+ih-(v-min)/(max-min)*ih]);
  const path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const area=path+` L${pts[pts.length-1][0]} ${pad.t+ih} L${pts[0][0]} ${pad.t+ih} Z`;
  const color=opt.color||'#2f6bff';
  let grid='';
  for(let i=0;i<=4;i++){
    const y=pad.t+ih-i*(ih/4), v=Math.round(min+(max-min)*i/4);
    grid+=`<line x1="${pad.l}" y1="${y}" x2="${W-pad.r}" y2="${y}" stroke="#eef0f5"/>
           <text x="${pad.l-6}" y="${y+4}" text-anchor="end" font-size="10.5" fill="#86909c">${opt.fmt?opt.fmt(v):v}</text>`;
  }
  let xl='';
  const step = Math.max(1, Math.ceil((data.length-1)/6));
  for(let i=0;i<data.length;i+=step){
    const l=labels[i]||'';
    if(!l) continue;
    xl+=`<text x="${pts[i][0]}" y="${H-8}" text-anchor="middle" font-size="10.5" fill="#86909c">${l}</text>`;
  }
  const lastI=data.length-1;
  if(lastI%step && labels[lastI]) xl+=`<text x="${pts[lastI][0]}" y="${H-8}" text-anchor="middle" font-size="10.5" fill="#86909c">${labels[lastI]}</text>`;
  const dots=pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="#fff" stroke="${color}" stroke-width="2"/>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px">
    <defs><linearGradient id="g${color.replace('#','')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    ${grid}<path d="${area}" fill="url(#g${color.replace('#','')})"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>${dots}${xl}</svg>`;
}

function multiLineChart(series, labels, opt={}){
  const W=opt.w||640,H=opt.h||210,pad={l:46,r:12,t:14,b:26};
  const iw=W-pad.l-pad.r, ih=H-pad.t-pad.b;
  labels = alignLabels(labels, series[0].data.length);
  const all=series.flatMap(s=>s.data);
  const max=Math.max(...all)*1.12, min=0;
  let grid='';
  for(let i=0;i<=4;i++){
    const y=pad.t+ih-i*(ih/4), v=Math.round(min+(max-min)*i/4);
    grid+=`<line x1="${pad.l}" y1="${y}" x2="${W-pad.r}" y2="${y}" stroke="#eef0f5"/>
           <text x="${pad.l-6}" y="${y+4}" text-anchor="end" font-size="10.5" fill="#86909c">${v}</text>`;
  }
  let paths='';
  series.forEach(s=>{
    const pts=s.data.map((v,i)=>[pad.l+i*(iw/(s.data.length-1)), pad.t+ih-(v-min)/(max-min)*ih]);
    paths+=`<path d="${pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round"/>`;
  });
  let xl='';
  const n=labels.length;
  const step=Math.max(1, Math.ceil((n-1)/6));
  for(let i=0;i<n;i+=step){
    const l=labels[i]||'';
    if(!l) continue;
    const x=pad.l+i*(iw/(n-1||1));
    xl+=`<text x="${x}" y="${H-8}" text-anchor="middle" font-size="10.5" fill="#86909c">${l}</text>`;
  }
  if((n-1)%step && labels[n-1]){
    const x=pad.l+(n-1)*(iw/(n-1||1));
    xl+=`<text x="${x}" y="${H-8}" text-anchor="middle" font-size="10.5" fill="#86909c">${labels[n-1]}</text>`;
  }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px">${grid}${paths}${xl}</svg>`;
}

function barChart(data, labels, opt={}){
  const W=opt.w||640,H=opt.h||200,pad={l:44,r:12,t:14,b:28};
  const iw=W-pad.l-pad.r, ih=H-pad.t-pad.b;
  labels = alignLabels(labels, data.length);
  const max=Math.max(...data)*1.15;
  const bw=Math.min(34, iw/data.length*0.6);
  let grid='';
  for(let i=0;i<=4;i++){
    const y=pad.t+ih-i*(ih/4), v=Math.round(max*i/4);
    grid+=`<line x1="${pad.l}" y1="${y}" x2="${W-pad.r}" y2="${y}" stroke="#eef0f5"/>
           <text x="${pad.l-6}" y="${y+4}" text-anchor="end" font-size="10.5" fill="#86909c">${v}</text>`;
  }
  let bars='';
  const step=Math.max(1, Math.ceil(data.length/10));
  data.forEach((v,i)=>{
    const x=pad.l+(i+0.5)*(iw/data.length)-bw/2, h=(v/max)*ih, y=pad.t+ih-h;
    const c=opt.colors?opt.colors[i]:(opt.color||'#2f6bff');
    const showLabel = (i%step===0 || i===data.length-1) && labels[i];
    bars+=`<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="3" fill="${c}"/>
           ${showLabel?`<text x="${x+bw/2}" y="${y-5}" text-anchor="middle" font-size="10.5" fill="#4e5969">${v}</text>
           <text x="${x+bw/2}" y="${H-10}" text-anchor="middle" font-size="10.5" fill="#86909c">${labels[i]}</text>`:''}`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px">${grid}${bars}</svg>`;
}

/* 标签与数据点对齐：把少量标签均匀映射到全部数据点，避免越界渲染 undefined */
function alignLabels(labels, n){
  if(!labels || !labels.length) return Array(n).fill('');
  if(labels.length === n) return labels;
  if(labels.length > n) return labels.slice(0, n);
  // 标签少于数据点：按位置插值取最近标签
  const out=[];
  for(let i=0;i<n;i++){
    const idx=Math.round(i*(labels.length-1)/(n-1||1));
    out.push(labels[Math.min(idx, labels.length-1)]);
  }
  return out;
}

function donut(data, opt={}){
  const size=opt.size||150, r=size/2-12, cx=size/2, cy=size/2;
  const total=data.reduce((a,b)=>a+b.v,0);
  let acc=0, arcs='';
  data.forEach(d=>{
    const a1=acc/total*Math.PI*2-Math.PI/2, a2=(acc+d.v)/total*Math.PI*2-Math.PI/2;
    const large=a2-a1>Math.PI?1:0;
    const x1=cx+r*Math.cos(a1), y1=cy+r*Math.sin(a1), x2=cx+r*Math.cos(a2), y2=cy+r*Math.sin(a2);
    arcs+=`<path d="M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${d.c}" stroke="#fff" stroke-width="2"/>`;
    acc+=d.v;
  });
  const ri=r*0.62;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${arcs}
    <circle cx="${cx}" cy="${cy}" r="${ri}" fill="#fff"/>
    <text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="17" font-weight="600" fill="#1d2129">${opt.center||total}</text>
    <text x="${cx}" y="${cy+13}" text-anchor="middle" font-size="10.5" fill="#86909c">${opt.sub||'合计'}</text></svg>`;
}

function sparkline(data, color='#2f6bff'){
  const W=120,H=38,max=Math.max(...data),min=Math.min(...data),rng=max-min||1;
  const pts=data.map((v,i)=>[i*(W/(data.length-1)), H-3-(v-min)/rng*(H-8)]);
  const path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  return `<svg class="spark" width="${W}" height="${H}"><path d="${path}" fill="none" stroke="${color}" stroke-width="1.8" opacity=".75"/></svg>`;
}

function hbar(items, opt={}){
  const max=Math.max(...items.map(i=>i.v));
  return items.map(i=>`<div style="margin-bottom:11px">
    <div class="flex-c" style="margin-bottom:5px"><span style="font-size:13px" class="f1">${i.k}</span>
      <span style="font-size:12.5px;color:var(--t2);font-variant-numeric:tabular-nums">${i.label||i.v}</span></div>
    <div class="bar ${i.cls||''}"><i style="width:${(i.v/max*100).toFixed(1)}%;${i.c?`background:${i.c}`:''}"></i></div></div>`).join('');
}
