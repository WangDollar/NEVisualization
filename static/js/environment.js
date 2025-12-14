// 环境影响评估页面的图表和交互逻辑

// 主题色配置
const themeColors = {
  primary: '#3a6df0',
  green: '#43cea2',
  yellow: '#f9a825',
  blue: '#2196f3',
  purple: '#9c27b0',
  gray: '#78909c'
};

// 检测是否为暗色模式
function isDarkMode() {
  return document.body.classList.contains('light-mode') ? false : true;
}

// 获取主题文字颜色
function getTextColor() {
  return isDarkMode() ? '#f9fafb' : '#3c3a3a';
}

// 初始化图表共同配置
function initChartOption() {
  return {
    textStyle: {
      color: getTextColor()
    },
    title: {
      textStyle: {
        color: getTextColor()
      }
    },
    legend: {
      textStyle: {
        color: getTextColor()
      }
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: isDarkMode() ? 'rgba(30, 30, 30, 0.9)' : 'rgba(255, 255, 255, 0.9)',
      borderColor: isDarkMode() ? '#333' : '#ccc',
      textStyle: {
        color: getTextColor()
      }
    }
  };
}

// 初始化所有图表
function initCharts() {
  initCarbonReductionChart();
  initEnergyTransitionChart();
}

// 碳减排趋势图表
function initCarbonReductionChart() {
  const carbonChart = echarts.init(document.getElementById('carbonReductionChart'));
  
  const option = {
    ...initChartOption(),
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
      axisLine: {
        lineStyle: {
          color: getTextColor()
        }
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '年度减排量(万吨)',
        nameTextStyle: {
          color: getTextColor()
        },
        position: 'left',
        axisLine: {
          lineStyle: {
            color: themeColors.green
          }
        },
        axisLabel: {
          formatter: '{value}'
        }
      },
      {
        type: 'value',
        name: '累计减排量(万吨)',
        nameTextStyle: {
          color: getTextColor()
        },
        position: 'right',
        axisLine: {
          lineStyle: {
            color: themeColors.primary
          }
        },
        axisLabel: {
          formatter: '{value}'
        }
      }
    ],
    series: [
      {
        name: '年度减排量',
        type: 'bar',
        barWidth: '30%',
        data: [42, 78, 125, 187, 253, 320, 415, 547, 725],
        itemStyle: {
          color: themeColors.green
        }
      },
      {
        name: '累计减排量',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: [42, 120, 245, 432, 685, 1005, 1420, 1967, 2783],
        symbolSize: 8,
        itemStyle: {
          color: themeColors.primary
        },
        lineStyle: {
          width: 3
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(58, 109, 240, 0.5)'
            },
            {
              offset: 1,
              color: 'rgba(58, 109, 240, 0.1)'
            }
          ])
        }
      }
    ]
  };
  
  carbonChart.setOption(option);
  
  // 响应窗口大小变化
  window.addEventListener('resize', function() {
    carbonChart.resize();
  });
}

// 能源结构转型分析图表
function initEnergyTransitionChart() {
  const energyChart = echarts.init(document.getElementById('energyTransitionChart'));
  
  const option = {
    ...initChartOption(),
    title: {
      text: '新能源汽车电力消费结构变化趋势',
      left: 'center',
      top: 10
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['可再生能源', '核电', '火电'],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['2018', '2019', '2020', '2021', '2022', '2023', '2024E'],
      axisLine: {
        lineStyle: {
          color: getTextColor()
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '占比(%)',
      axisLine: {
        lineStyle: {
          color: getTextColor()
        }
      },
      max: 100
    },
    series: [
      {
        name: '可再生能源',
        type: 'bar',
        stack: '电力来源',
        emphasis: {
          focus: 'series'
        },
        data: [25.8, 28.3, 31.5, 34.2, 38.6, 42.7, 48.3],
        itemStyle: {
          color: themeColors.green
        }
      },
      {
        name: '核电',
        type: 'bar',
        stack: '电力来源',
        emphasis: {
          focus: 'series'
        },
        data: [15.2, 16.5, 17.3, 18.0, 18.8, 19.8, 20.2],
        itemStyle: {
          color: themeColors.blue
        }
      },
      {
        name: '火电',
        type: 'bar',
        stack: '电力来源',
        emphasis: {
          focus: 'series'
        },
        data: [59.0, 55.2, 51.2, 47.8, 42.6, 37.5, 31.5],
        itemStyle: {
          color: themeColors.yellow
        }
      }
    ]
  };
  
  energyChart.setOption(option);
  
  // 响应窗口大小变化
  window.addEventListener('resize', function() {
    energyChart.resize();
  });
}

// 监听主题变化，更新图表
document.querySelector('.dark-light').addEventListener('click', function() {
  // 给图表一些时间更新DOM
  setTimeout(() => {
    initCharts();
  }, 300);
});

// 页面加载完成后初始化图表
document.addEventListener('DOMContentLoaded', function() {
  initCharts();
});
