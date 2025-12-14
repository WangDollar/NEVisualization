// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', function () {
  // 初始化所有图表
  fetchQuadrantData().then(data => {
    initQuadrantCharts('age', data);
    updateQuadrantAnalysisText('age', data);

    // 为四象限切换按钮添加事件监听
    document.querySelectorAll('.quadrant-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.quadrant-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        const currentDimension = this.dataset.dimension;
        initQuadrantCharts(currentDimension, data);
        updateQuadrantAnalysisText(currentDimension, data);
      });
    });
  }).catch(error => {
    console.error("加载四象限数据失败:", error);
  });
});

// 获取四象限图表数据
async function fetchQuadrantData() {
  try {
    const response = await fetch('../static/json/buy.json');
    if (!response.ok) {
      throw new Error(`加载数据失败: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("获取四象限数据时出错:", error);
    throw error;
  }
}


// 初始化四象限图表 - 消费者购买决策四维分析
function initQuadrantCharts(dimension, data) {
  // 根据维度过滤数据
  const filteredData = data.filter(item => item.dimension === dimension);

  // 四种维度下的四象限布局
  const dimensionLayouts = {
    'age': {
      'top-left': 0,  // 年轻消费者
      'top-right': 1, // 中年消费者
      'bottom-left': 2, // 高龄消费者
      'bottom-right': 'comparison' // 对比图表
    },
    'income': {
      'top-left': 0,  // 低收入群体
      'top-right': 1, // 中等收入群体
      'bottom-left': 2, // 高收入群体
      'bottom-right': 'comparison' // 对比图表
    },
    'location': {
      'top-left': 0,  // 一线城市消费者
      'top-right': 1, // 二线城市消费者
      'bottom-left': 2, // 三四线城市消费者
      'bottom-right': 'comparison' // 对比图表
    },
    'purpose': {
      'top-left': 0,  // 家庭用车
      'top-right': 1, // 通勤用车
      'bottom-left': 2, // 商务用车
      'bottom-right': 'comparison' // 对比图表
    }
  };

  // 获取图表标题映射
  const titleMap = {
    'age': ['年轻消费者(25-35岁)购买决策因素', '中年消费者(35-50岁)购买决策因素', '高龄消费者(50岁以上)购买决策因素', '不同年龄段消费者对比'],
    'income': ['低收入群体购买决策因素', '中等收入群体购买决策因素', '高收入群体购买决策因素', '不同收入群体对比'],
    'location': ['一线城市消费者购买决策因素', '二线城市消费者购买决策因素', '三四线城市消费者购买决策因素', '不同城市层级消费者对比'],
    'purpose': ['家庭用车购买决策因素', '通勤用车购买决策因素', '商务用车购买决策因素', '不同用车目的对比']
  };

  // 初始化四个象限图表
  const positions = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

  positions.forEach(pos => {
    const chartDom = document.getElementById(`quadrant-${pos}`);
    const myChart = echarts.init(chartDom);

    // 判断是单独的雷达图还是对比图表
    if (pos === 'bottom-right') {
      // 渲染对比图表 - 柱状图
      renderComparisonChart(myChart, filteredData, titleMap[dimension][3], dimension);
    } else {
      // 获取数据索引
      const dataIndex = dimensionLayouts[dimension][pos];
      // 渲染雷达图
      renderRadarChart(myChart, filteredData[dataIndex], titleMap[dimension][dataIndex]);
    }

    // 窗口变化重置大小
    window.addEventListener('resize', function () {
      myChart.resize();
    });
  });
}

// 渲染雷达图
function renderRadarChart(chart, data, title) {
  // 从数据中提取指标和值
  const factors = data.factors;
  const indicators = Object.keys(factors).map(key => {
    return { name: key, max: 100 };
  });
  const values = Object.values(factors);

  // 配置雷达图
  const option = {
    title: {
      text: title,
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 14,
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'item'
    },
    radar: {
      indicator: indicators,
      radius: '60%',
      axisName: {
        color: '#333',
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        padding: [3, 5]
      }
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: values,
            name: data.group,
            areaStyle: {
              opacity: 0.6
            },
            lineStyle: {
              width: 2
            }
          }
        ],
        emphasis: {
          areaStyle: {
            opacity: 0.8
          }
        }
      }
    ]
  };

  // 根据不同维度设置不同颜色
  if (data.dimension === 'age') {
    if (data.group.includes('年轻')) {
      option.series[0].data[0].areaStyle.color = 'rgba(84, 112, 198, 0.6)';
      option.series[0].data[0].lineStyle.color = '#5470c6';
      option.series[0].data[0].itemStyle = { color: '#5470c6' };
    } else if (data.group.includes('中年')) {
      option.series[0].data[0].areaStyle.color = 'rgba(145, 204, 117, 0.6)';
      option.series[0].data[0].lineStyle.color = '#91cc75';
      option.series[0].data[0].itemStyle = { color: '#91cc75' };
    } else {
      option.series[0].data[0].areaStyle.color = 'rgba(238, 102, 102, 0.6)';
      option.series[0].data[0].lineStyle.color = '#ee6666';
      option.series[0].data[0].itemStyle = { color: '#ee6666' };
    }
  } else if (data.dimension === 'income') {
    if (data.group.includes('低')) {
      option.series[0].data[0].areaStyle.color = 'rgba(250, 200, 88, 0.6)';
      option.series[0].data[0].lineStyle.color = '#fac858';
      option.series[0].data[0].itemStyle = { color: '#fac858' };
    } else if (data.group.includes('中等')) {
      option.series[0].data[0].areaStyle.color = 'rgba(115, 192, 222, 0.6)';
      option.series[0].data[0].lineStyle.color = '#73c0de';
      option.series[0].data[0].itemStyle = { color: '#73c0de' };
    } else {
      option.series[0].data[0].areaStyle.color = 'rgba(156, 142, 233, 0.6)';
      option.series[0].data[0].lineStyle.color = '#9c8ee9';
      option.series[0].data[0].itemStyle = { color: '#9c8ee9' };
    }
  } else {
    // 其他维度使用随机颜色
    const colors = ['#5470c6', '#91cc75', '#ee6666', '#fac858', '#73c0de', '#9c8ee9'];
    const colorIndex = Math.floor(Math.random() * colors.length);
    option.series[0].data[0].areaStyle.color = colors[colorIndex].replace(')', ', 0.6)').replace('rgb', 'rgba');
    option.series[0].data[0].lineStyle.color = colors[colorIndex];
    option.series[0].data[0].itemStyle = { color: colors[colorIndex] };
  }

  chart.setOption(option);
}

// 渲染对比图表
function renderComparisonChart(chart, data, title, dimension) {
  // 获取所有因素名称集合
  const allFactors = new Set();
  data.forEach(item => {
    Object.keys(item.factors).forEach(factor => {
      allFactors.add(factor);
    });
  });

  // 构建图表数据
  const categories = Array.from(allFactors);
  const series = data.map(item => {
    const seriesData = categories.map(category => {
      return item.factors[category] || 0;
    });

    return {
      name: item.group,
      type: 'bar',
      data: seriesData,
      emphasis: {
        focus: 'series'
      }
    };
  });

  // 颜色映射
  const colors = ['#5470c6', '#91cc75', '#ee6666', '#fac858', '#73c0de', '#9c8ee9'];
  series.forEach((item, index) => {
    item.itemStyle = {
      color: colors[index % colors.length]
    };
  });

  // 配置柱状图
  const option = {
    title: {
      text: title,
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 14,
        color: '#555'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: data.map(item => item.group),
      bottom: 5,
      type: 'scroll'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '20%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      max: 100
    },
    series: series
  };

  chart.setOption(option);
}

const dimensionAnalysisTexts = {
  'age': {
    title: "年龄层维度深度解析",
    overall_analysis: "不同年龄段的消费者在选择新能源汽车时，其决策因素呈现出明显差异。年轻一代更倾向于追求智能化、个性化设计及驾驶体验；中年消费者则更注重车辆的实用性、安全性及家庭适用性；而年长者可能更看重品牌的可靠性、操作便捷性及舒适度。",
    key_factors_summary: "价格敏感度、品牌声誉和科技配置是跨年龄段普遍关注的因素，但各自的权重随年龄变化。",
    groups: {
      "年轻消费者": {
        analysis: "年轻消费者（如25-35岁）通常对新兴技术接受度高，乐于尝试新品牌和新功能。他们关注车辆的社交属性和个性化表达，因此科技配置（如智能座舱、自动驾驶辅助）和前卫的设计外观是重要吸引点。虽然也关注价格，但更愿意为心仪的特性支付一定溢价。",
        dominant_factors: "科技配置、设计外观、品牌创新性。"
      },
      "中年消费者": {
        analysis: "中年消费者（如35-50岁）购车决策更为理性，综合考虑家庭需求、经济成本和长期价值。他们可能已组建家庭，因此车辆的空间、安全性、续航里程和使用成本（包括能耗、保养）成为核心考量。品牌口碑和成熟度也是他们信任的基石。",
        dominant_factors: "实用性（空间、安全）、经济性（价格、使用成本）、品牌口碑。"
      },
      "高龄消费者": {
        analysis: "高龄消费者（50岁以上）可能更看重车辆的舒适性、易操作性和品牌的传统信誉。他们对过于复杂的科技配置需求不高，反而更喜欢经典设计和可靠的性能。售后服务的便利性和品牌的长期保障也是重要因素。",
        dominant_factors: "品牌信誉、舒适性、操作便捷性、安全性。"
      }
    }
  },
  'income': {
    title: "收入层维度深度解析",
    overall_analysis: "收入水平直接影响消费者的购买力及对价格的敏感程度。不同收入群体在购车预算、车型选择以及对附加价值的期望上存在显著区别。",
    key_factors_summary: "价格敏感度、使用成本和政策补贴是收入维度下的核心考量因素。",
    groups: {
      "低收入群体": {
        analysis: "低收入群体对价格极为敏感，购车预算有限。他们更关注车辆的初始购置成本、日常使用经济性（如电耗）以及政府提供的补贴政策。车辆的保值率和基础实用性也是重要决策点。",
        dominant_factors: "绝对价格、使用成本（能耗）、政策补贴力度。"
      },
      "中等收入群体": {
        analysis: "中等收入群体在价格和品质之间寻求平衡。他们有一定的购买力，会关注车辆的综合性价比，包括品牌、配置、性能和后期维护成本。政策补贴虽然仍有吸引力，但已不是唯一决定因素。",
        dominant_factors: "性价比、品牌与配置均衡、保值率、充电便利性。"
      },
      "高收入群体": {
        analysis: "高收入群体价格敏感度相对较低，更看重品牌价值、车辆性能、科技含量以及个性化体验。他们可能将车辆视为身份的象征，对高端品牌和豪华配置有较高偏好。环保理念和创新技术也可能成为他们的关注点。",
        dominant_factors: "品牌力、性能体验、科技配置、设计与个性化。"
      }
    }
  },
  'location': {
    title: "城市层级维度深度解析",
    overall_analysis: "不同城市级别的基础设施（尤其是充电设施）、交通状况、限购政策以及消费观念差异，导致了消费者在购车决策上的不同侧重。",
    key_factors_summary: "充电便利性、限购政策影响以及对车辆尺寸和续航的实际需求是城市层级维度的主要区分点。",
    groups: {
      "一线城市消费者": {
        analysis: "一线城市消费者面临更严格的限购政策和更拥堵的交通状况。因此，新能源牌照的获取便利性成为重要驱动因素。同时，由于公共充电设施相对完善，他们对车辆的科技配置、品牌形象和智能化体验有较高要求。",
        dominant_factors: "限购政策（牌照）、充电设施覆盖度、科技配置。"
      },
      "二线城市消费者": {
        analysis: "二线城市消费者在限购压力上可能小于一线城市，但充电设施的便利性仍是重要考量。他们对价格和实用性的关注度相对均衡，品牌偏好和车辆综合性能是主要决策依据。",
        dominant_factors: "价格与品牌均衡、充电便利性、车辆综合性能。"
      },
      "三四线城市消费者": {
        analysis: "三四线及以下城市消费者可能面临充电设施不足的问题，因此对车辆的续航里程和家用充电桩的安装便利性更为关注。价格敏感度相对较高，对品牌的追求可能不如对实用性和口碑的重视。",
        dominant_factors: "价格敏感度、续航里程（充电焦虑）、停车与充电便利性。"
      }
    }
  },
  'purpose': {
    title: "用车目的维度深度解析",
    overall_analysis: "消费者的主要用车目的（如家庭、通勤、商务）决定了其对车辆功能、空间、性能和形象的不同需求。",
    key_factors_summary: "根据不同用车场景，对空间、续航、智能化程度和品牌形象的侧重各有不同。",
    groups: {
      "家庭用车": {
        analysis: "以家庭为主要用车目的的消费者，首要考虑的是车辆的空间、安全性、舒适性和多功能性。续航里程需要满足家庭出行需求，智能化配置也日益受到重视，如图乘员的娱乐系统和安全辅助功能。",
        dominant_factors: "空间与座椅布局、安全性、续航里程、乘坐舒适性。"
      },
      "通勤用车": {
        analysis: "通勤用车更注重经济性、灵活性和充电便利性。较小的车身尺寸可能更适合城市拥堵路况和停车。续航里程需满足日常通勤，智能化配置如导航和语音助手能提升通勤体验。",
        dominant_factors: "经济性（购车与用车成本）、充电便利性、驾驶灵活性。"
      },
      "商务用车": {
        analysis: "商务用途的消费者对车辆的品牌形象、外观设计、乘坐舒适性和科技配置有较高要求，因为车辆往往代表公司或个人形象。较长的续航里程和稳定的性能也是商务出行的保障。",
        dominant_factors: "品牌形象与外观设计、乘坐舒适性与豪华感、科技配置与智能化。"
      }
    }
  }
};

function updateQuadrantAnalysisText(dimension, fullQuadrantData) {
  const container = document.getElementById('quadrant-analysis-text');
  if (!container) {
    console.error('Analysis text container not found!');
    return;
  }

  const analysisContent = dimensionAnalysisTexts[dimension];
  if (!analysisContent) {
    container.innerHTML = '<p>暂无对此维度的分析。</p>';
    return;
  }

  let html = `<h3>${analysisContent.title}</h3>`;
  html += `<p>${analysisContent.overall_analysis}</p>`;
  html += `<p><strong>关键影响因素总结:</strong> ${analysisContent.key_factors_summary}</p>`;

  // Add analysis for each group within the dimension
  // Make sure the group names in `buy.json` match the keys in `dimensionAnalysisTexts[dimension].groups`
  const groupsInDimension = fullQuadrantData.filter(item => item.dimension === dimension);

  groupsInDimension.forEach(groupData => {
    const groupName = groupData.group; // e.g., "年轻消费者", "低收入群体" etc.
    if (analysisContent.groups && analysisContent.groups[groupName]) {
      const groupSpecificAnalysis = analysisContent.groups[groupName];
      html += `<h4>${groupName}分析</h4>`;
      html += `<p>${groupSpecificAnalysis.analysis}</p>`;
      html += `<p><strong>主要考虑因素:</strong> ${groupSpecificAnalysis.dominant_factors}</p>`;
    } else {
      // This else block can help debug if group names don't match
      console.warn(`No analysis text found for group: ${groupName} in dimension: ${dimension}`);
    }
  });

  container.innerHTML = html;
}