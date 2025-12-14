// 首页销量概览图表
document.addEventListener('DOMContentLoaded', function () {
  // 为热门车型轮播中的按钮添加事件监听
  document.querySelectorAll('.car-info .content-button').forEach(button => {
    button.addEventListener('click', function (e) {
      e.stopPropagation();
      const carName = this.parentElement.querySelector('h3').textContent;

      // 根据车型名称确定跳转链接
      let url = '';
      if (carName.includes('小米SU7')) {
        url = 'https://www.autohome.com.cn/6962/#pvareaid=6861421';
      } else if (carName.includes('特斯拉 Model Y')) {
        url = 'https://www.autohome.com.cn/5769/#pvareaid=6861421';
      } else if (carName.includes('比亚迪 秦PLUS')) {
        url = 'https://www.autohome.com.cn/5964/#pvareaid=6861421';
      } else {
        // 如果没有匹配的车型，跳转到车型详情页
        url = '/vehicles';
      }

      // 打开新窗口跳转到对应链接
      window.open(url, '_blank');
    });
  });
});

// 首页市场概览仪表盘
document.addEventListener('DOMContentLoaded', function () {
  fetch('../static/data/market_overview_data.json')
    .then(response => response.json())
    .then(data => {
      const chartDom = document.getElementById('gauge-chart-container');
      if (chartDom) {
        const myChart = echarts.init(chartDom);
        const penetrationValue = data.marketPenetration.value;
        let penetrationStatus = '';
        let statusColor = '';

        if (penetrationValue < 30) {
          penetrationStatus = '市场渗透率较低';
          statusColor = '#fd666d'; // Red for low
        } else if (penetrationValue < 70) {
          penetrationStatus = '市场渗透率良好';
          statusColor = '#37a2da'; // Blue for good
        } else {
          penetrationStatus = '市场渗透率优秀';
          statusColor = '#67e0e3'; // Green for excellent
        }

        const option = {
          tooltip: {
            formatter: '{a} <br/>{b} : {c}% <br/>状态 : ' + penetrationStatus
          },
          title: {
            text: penetrationStatus,
            left: 'center',
            top: '65%', // Adjust position to be below the detail
            textStyle: {
              color: statusColor,
              fontSize: 16,
              fontWeight: 'bold'
            }
          },
          series: [
            {
              name: '市场指标',
              type: 'gauge',
              detail: {
                formatter: '{value}%', // Keep the percentage
                valueAnimation: true,
                offsetCenter: [0, '-10%'], // Move percentage and name up a bit
                fontSize: 28, // Slightly larger percentage
                fontWeight: 'bold',
                color: 'auto' // Use series color
              },
              data: [
                {
                  value: penetrationValue,
                  name: data.marketPenetration.name // This name will appear below the value if title is configured
                }
              ],
              axisLine: {
                lineStyle: {
                  width: 20,
                  color: [
                    [0.3, '#fd666d'], // Low
                    [0.7, '#37a2da'], // Medium
                    [1, '#67e0e3']   // High
                  ]
                }
              },
              pointer: {
                itemStyle: {
                  color: 'auto'
                }
              },
              axisTick: {
                distance: -20,
                length: 8,
                lineStyle: {
                  color: '#fff',
                  width: 2
                }
              },
              splitLine: {
                distance: -20,
                length: 20,
                lineStyle: {
                  color: '#fff',
                  width: 4
                }
              },
              axisLabel: {
                color: 'auto',
                distance: 25,
                fontSize: 15
              },
              title: { // This is for the 'name' in data item
                offsetCenter: [0, '15%'], // Position for the 'name' (e.g., '市场渗透率')
                fontSize: 14,
                color: '#999'
              },
            }
          ]
        };
        myChart.setOption(option);

        // Update the analysis text
        const analysisTextElement = document.getElementById('penetration-analysis-text');
        if (analysisTextElement) {
          let analysisMessage = '';
          if (penetrationValue < 30) {
            analysisMessage = `当前新能源汽车市场渗透率为 ${penetrationValue}%，处于发展初期。这表明市场尚有巨大的增长潜力，但也可能面临消费者接受度不高、充电等基础设施尚不完善、购车成本相对较高等挑战。未来需要政策持续引导和产业链共同努力。`;
          } else if (penetrationValue < 70) {
            analysisMessage = `当前新能源汽车市场渗透率为 ${penetrationValue}%，表现良好，已进入快速成长期。市场正稳步扩大，消费者对新能源汽车的认知和接受度显著提高，产品选择日益丰富，相关产业链也日趋成熟。此阶段是市场份额抢占和技术迭代的关键时期。`;
          } else {
            analysisMessage = `当前新能源汽车市场渗透率为 ${penetrationValue}%，已达到较高水平，市场进入成熟期。新能源汽车已成为市场重要组成部分，技术成熟度高，配套设施相对完善，消费者购买意愿强烈。未来市场竞争将更侧重于品牌、服务及智能化体验。`;
          }
          analysisTextElement.textContent = analysisMessage;
        }

      } else {
        console.error('Gauge chart container not found!');
      }
    })
    .catch(error => console.error('Error fetching market overview data:', error));
});