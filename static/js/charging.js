document.addEventListener('DOMContentLoaded', function () {
  // 定义DOM元素
  const mapSection = document.getElementById('mapSection');
  const trendSection = document.getElementById('trendSection');
  const chargeMapLink = document.getElementById('chargeMap');
  const chargeTrendLink = document.getElementById('chargeTrend');
  const mapAnalysisSection = document.getElementById('mapAnalysisSection');
  const mapAnalysisContent = document.getElementById('mapAnalysisContent');
  const trendAnalysisSection = document.getElementById('trendAnalysisSection');
  const trendAnalysisContent = document.getElementById('trendAnalysisContent');

  // 初始化图表
  let mapChart = echarts.init(document.getElementById('chargeMapChart'));
  let trendChart = echarts.init(document.getElementById('chargeTrendChart'));

  // 为导航链接添加事件监听器
  chargeMapLink.addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelectorAll('.main-header-link').forEach(el => el.classList.remove('is-active'));
    this.classList.add('is-active');
    mapSection.style.display = 'block';
    trendSection.style.display = 'none';
    mapChart.resize();
  });

  chargeTrendLink.addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelectorAll('.main-header-link').forEach(el => el.classList.remove('is-active'));
    this.classList.add('is-active');
    mapSection.style.display = 'none';
    trendSection.style.display = 'block';
    trendChart.resize();
  });

  // 获取2025年各省份充电桩数据
  fetch('/api/ev_chargestations_province2025')
    .then(response => response.json())
    .then(data => {
      renderProvinceMap(data);
    })
    .catch(error => console.error('获取省份充电桩数据失败:', error));

  // 获取近两年充电桩数据
  fetch('/api/ev_chargestations')
    .then(response => response.json())
    .then(data => {
      renderTrendChart(data);
    })
    .catch(error => console.error('获取充电桩趋势数据失败:', error));

  // 渲染省份充电桩分布地图
  function renderProvinceMap(provinceData) {
    // 省份名称映射表
    const provinceMap = {
      '广东省': '广东',
      '浙江省': '浙江',
      '江苏省': '江苏',
      '上海市': '上海',
      '山东省': '山东',
      '河南省': '河南',
      '安徽省': '安徽',
      '湖北省': '湖北',
      '四川省': '四川',
      '北京市': '北京',
      '河北省': '河北',
      '福建省': '福建',
      '天津市': '天津',
      '陕西省': '陕西',
      '广西壮族自治区': '广西',
      '湖南省': '湖南',
      '重庆市': '重庆',
      '山西省': '山西',
      '云南省': '云南',
      '江西省': '江西',
      '海南省': '海南',
      '贵州省': '贵州',
      '内蒙古自治区': '内蒙古',
      '辽宁省': '辽宁',
      '新疆维吾尔自治区': '新疆',
      '甘肃省': '甘肃',
      '黑龙江省': '黑龙江',
      '吉林省': '吉林',
      '宁夏回族自治区': '宁夏',
      '青海省': '青海',
      '西藏自治区': '西藏',
      '澳门特别行政区': '澳门',
      '香港特别行政区': '香港',
      '台湾省': '台湾'
    };

    // 对数据进行格式化
    const formattedData = provinceData.map(item => {
      return {
        name: provinceMap[item.省份] || item.省份, // 使用映射表转换名称
        value: parseInt(item["公共充电桩/台"])
      };
    });

    // --- Begin Data Analysis for Map ---
    if (formattedData.length > 0) {
      const totalPiles = formattedData.reduce((sum, item) => sum + item.value, 0);
      const averagePiles = totalPiles / formattedData.length;

      let maxPilesItem = formattedData[0];
      let minPilesItem = formattedData[0];

      for (let i = 1; i < formattedData.length; i++) {
        if (formattedData[i].value > maxPilesItem.value) {
          maxPilesItem = formattedData[i];
        }
        if (formattedData[i].value < minPilesItem.value) {
          minPilesItem = formattedData[i];
        }
      }

      let analysisHTML = `<p>根据2025年各省充电桩分布数据（截止2月底），我们观察到以下关键点：</p>`;
      analysisHTML += `<ul>`;
      analysisHTML += `<li><strong>总计充电桩数量:</strong> ${totalPiles.toLocaleString()} 台</li>`;
      analysisHTML += `<li><strong>省均充电桩数量:</strong> ${averagePiles.toLocaleString(undefined, { maximumFractionDigits: 0 })} 台</li>`;
      analysisHTML += `<li><strong>数量最多省份:</strong> ${maxPilesItem.name} (${maxPilesItem.value.toLocaleString()} 台)</li>`;
      analysisHTML += `<li><strong>数量最少省份:</strong> ${minPilesItem.name} (${minPilesItem.value.toLocaleString()} 台)</li>`;
      analysisHTML += `</ul>`;
      analysisHTML += `<p>这些数据显示了区域间充电设施建设的差异，部分省份如 ${maxPilesItem.name} 在充电桩普及方面领先，而 ${minPilesItem.name} 等地区仍有较大发展空间。这种分布格局对新能源汽车的跨区域使用和推广具有重要影响。</p>`;

      mapAnalysisContent.innerHTML = analysisHTML;
      mapAnalysisSection.style.display = 'block'; // Show the analysis section
    } else {
      mapAnalysisContent.innerHTML = '<p>暂无足够数据进行分析。</p>';
      mapAnalysisSection.style.display = 'block';
    }
    // --- End Data Analysis for Map ---

    // 计算数据范围
    const dataValues = formattedData.map(item => item.value);
    const maxValue = Math.max(...dataValues);
    const minValue = Math.min(...dataValues);

    // 配置地图选项
    const option = {
      title: {
        text: '2025年全国各省充电桩分布情况（截止2月底）',
        left: 'center',
        top: 20,
        textStyle: {
          color: '#ffffff',
          fontSize: 22,
          textBorderColor: 'rgba(0, 0, 0, 0.3)',
          textBorderWidth: 3,
          textShadowBlur: 10,
          textShadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: function (params) {
          if (params.value) {
            return params.name + '<br/>充电桩数量: ' + params.value.toLocaleString() + '台';
          } else {
            return params.name + '<br/>暂无数据';
          }
        },
        textStyle: {
          fontSize: 16
        },
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderColor: '#555',
        borderWidth: 2,
        padding: [10, 15],
        textStyle: {
          color: '#fff'
        },
        extraCssText: 'box-shadow: 0 4px 12px rgba(0,0,0,0.5);'
      },
      visualMap: {
        min: minValue,
        max: maxValue,
        left: 'left',
        top: 'bottom',
        text: ['高', '低'],
        calculable: true,
        inRange: {
          color: ['#00ffff', '#00b0ff', '#0080ff', '#0050ff', '#0000ff']
        },
        textStyle: {
          color: '#ffffff',
          fontSize: 14,
          textShadowBlur: 5,
          textShadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      series: [{
        name: '充电桩数量',
        type: 'map',
        map: 'china',
        roam: true,
        emphasis: {
          label: {
            show: true,
            color: '#ffffff',
            fontSize: 14,
            fontWeight: 'bold',
            textShadowBlur: 5,
            textShadowColor: 'rgba(0, 0, 0, 0.5)'
          },
          itemStyle: {
            areaColor: '#13a8ff',
            borderColor: 'rgba(255, 255, 255, 0.8)',
            borderWidth: 2,
            shadowBlur: 15,
            shadowColor: 'rgba(0, 100, 255, 0.5)'
          }
        },
        data: formattedData,
        label: {
          show: true,
          color: '#ffffff',
          fontSize: 12,
          fontWeight: 'bold',
          textShadowBlur: 5,
          textShadowColor: 'rgba(0, 0, 0, 0.5)'
        },
        itemStyle: {
          areaColor: '#13162c'
        },
        animationDuration: 1000,
        animationEasing: 'cubicOut',
        animationDelayUpdate: function (idx) {
          return idx * 50;
        }
      }],
      backgroundColor: 'transparent'
    };

    mapChart.setOption(option);

    // 添加地图鼠标交互
    mapChart.on('mouseover', { seriesIndex: 0 }, function (params) {
      const view = mapChart.getModel().getComponent('series', 0).coordinateSystem.getViewRect();
      const point = mapChart.convertToPixel('geo', provinceData.find(item => item.省份 === params.name)?.value || [0, 0]);
      mapChart.dispatchAction({
        type: 'highlight',
        seriesIndex: 0,
        name: params.name
      });
    });

    mapChart.on('mouseout', { seriesIndex: 0 }, function (params) {
      mapChart.dispatchAction({
        type: 'downplay',
        seriesIndex: 0,
        name: params.name
      });
    });
  }

  // 渲染充电桩增长趋势图表
  function renderTrendChart(trendData) {
    // 排序数据
    trendData.sort((a, b) => new Date(a.时间) - new Date(b.时间));

    console.log("趋势数据:", trendData); // 添加调试信息查看数据结构

    // 提取时间和数量
    const times = trendData.map(item => {
      // 优化时间显示格式，只显示年份和月份
      const date = new Date(item.时间);
      return date.getFullYear() + '/' + (date.getMonth() + 1);
    });

    const amounts = trendData.map(item => {
      const value = item["公共充电桩保有量/万台"] || item["公共充电桩保有量"] ||
        item["公告充电桩保有量"] || item["充电桩保有量"] || 0;
      return parseFloat(value);
    });

    console.log("解析后的数据:", times, amounts); // 添加调试信息

    // 计算月度增长率
    const growthRates = [];
    for (let i = 1; i < amounts.length; i++) {
      if (amounts[i - 1] && amounts[i - 1] > 0) {
        const growthRate = ((amounts[i] - amounts[i - 1]) / amounts[i - 1] * 100).toFixed(1);
        growthRates.push(parseFloat(growthRate));
      } else {
        growthRates.push(0);
      }
    }
    growthRates.unshift(0);

    // 计算年度同比增长率
    const yearlyGrowthRate = [];
    for (let i = 0; i < amounts.length; i++) {
      if (i >= 12 && amounts[i - 12] > 0) {
        const annualGrowth = ((amounts[i] - amounts[i - 12]) / amounts[i - 12] * 100).toFixed(1);
        yearlyGrowthRate.push(parseFloat(annualGrowth));
      } else {
        yearlyGrowthRate.push(null);
      }
    }

    // --- Begin Trend Prediction (Simple Linear Extrapolation for next 3 months) ---
    let predictedTimes = [];
    let predictedAmounts = [];
    let predictedGrowthRates = []; // For visualization if needed

    if (amounts.length >= 2) {
      const lastDate = new Date(trendData[trendData.length - 1].时间);
      const lastAmount = amounts[amounts.length - 1];
      const secondLastAmount = amounts[amounts.length - 2];
      const monthlyChange = lastAmount - secondLastAmount; // Simple difference

      for (let i = 1; i <= 3; i++) {
        const nextDate = new Date(lastDate);
        nextDate.setMonth(lastDate.getMonth() + i);
        predictedTimes.push(nextDate.getFullYear() + '/' + (nextDate.getMonth() + 1));

        // Linear extrapolation
        const predictedValue = lastAmount + (monthlyChange * i);
        predictedAmounts.push(parseFloat(predictedValue.toFixed(1)));

        // Predict growth rate based on the last actual growth rate or an average
        if (growthRates.length > 0) {
          const lastGrowthRate = growthRates[growthRates.length - 1];
          // For simplicity, let's assume growth rate might moderate slightly or use last known
          predictedGrowthRates.push(parseFloat((lastGrowthRate * 0.95).toFixed(1))); // Example: slight moderation
        } else {
          predictedGrowthRates.push(0)
        }
      }
    }
    // --- End Trend Prediction ---

    // --- Begin Trend Analysis Text ---
    let trendAnalysisHTML = '';
    if (amounts.length > 0) {
      const latestAmount = amounts[amounts.length - 1];
      const latestTime = times[times.length - 1];
      const latestGrowthRate = growthRates.length > 0 ? growthRates[growthRates.length - 1] : 'N/A';
      const latestYearlyGrowthRate = yearlyGrowthRate.length > 0 && yearlyGrowthRate[yearlyGrowthRate.length - 1] !== null ? yearlyGrowthRate[yearlyGrowthRate.length - 1] : 'N/A';

      trendAnalysisHTML += `<p>截至 ${latestTime}，公共充电桩保有量达到 <strong>${latestAmount.toLocaleString()} 万台</strong>。</p>`;
      if (latestGrowthRate !== 'N/A') {
        trendAnalysisHTML += `<p>最近一个月的月度增长率为 <strong>${latestGrowthRate}%</strong>。</p>`;
      }
      if (latestYearlyGrowthRate !== 'N/A') {
        trendAnalysisHTML += `<p>同比增长率为 <strong>${latestYearlyGrowthRate}%</strong>。</p>`;
      }

      trendAnalysisHTML += `<p>数据显示，公共充电桩数量在过去两年呈现持续增长态势。这反映了新能源汽车市场的快速发展以及配套基础设施建设的加速。`;

      if (predictedAmounts.length > 0) {
        trendAnalysisHTML += ` 基于当前的增长趋势进行的简单线性外推预测，未来三个月充电桩数量可能继续增加：</p>`;
        trendAnalysisHTML += `<ul>`;
        predictedTimes.forEach((time, index) => {
          trendAnalysisHTML += `<li>预计 ${time}: <strong>${predictedAmounts[index].toLocaleString()} 万台</strong></li>`;
        });
        trendAnalysisHTML += `</ul>`;
        trendAnalysisHTML += `<p><strong>请注意：</strong>以上预测为基于近期数据的简单推算，实际增长可能受政策、市场需求、技术发展等多种因素影响，仅供参考。</p>`;
      } else {
        trendAnalysisHTML += `</p>`;
      }
    } else {
      trendAnalysisHTML = '<p>暂无足够数据进行趋势分析和预测。</p>';
    }
    trendAnalysisContent.innerHTML = trendAnalysisHTML;
    trendAnalysisSection.style.display = 'block';
    // --- End Trend Analysis Text ---

    // 配置趋势图表选项
    const option = {
      title: {
        text: '近两年公共充电桩增长趋势',
        left: 'center',
        top: '-4px',
        textStyle: {
          color: '#ffffff',
          fontSize: 22,
          textBorderColor: 'rgba(0, 0, 0, 0.3)',
          textBorderWidth: 3,
          textShadowBlur: 10,
          textShadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999'
          },
          label: {
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            borderColor: '#01c9ff',
            borderWidth: 1,
            shadowBlur: 5,
            shadowColor: 'rgba(0, 0, 0, 0.3)'
          }
        },
        formatter: function (params) {
          let result = '<div style="font-weight:bold;margin-bottom:5px;">' + params[0].name + '</div>';
          params.forEach(param => {
            let color = param.color;
            let value = param.value;
            if (param.seriesName.includes('增长率')) {
              value = value !== null ? value + '%' : '无数据';
            } else {
              value = value + ' 万台';
            }
            result += `<div style="display:flex;align-items:center;margin:6px 0;">
              <span style="display:inline-block;margin-right:8px;border-radius:10px;width:10px;height:10px;background-color:${color};"></span>
              <span>${param.seriesName}:</span>
              <span style="font-weight:bold;margin-left:5px;">${value}</span>
            </div>`;
          });
          return result;
        },
        textStyle: {
          fontSize: 14
        },
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderColor: '#555',
        borderWidth: 2,
        padding: [10, 15],
        extraCssText: 'box-shadow: 0 4px 12px rgba(0,0,0,0.5);'
      },
      legend: {
        data: ['充电桩数量(万台)', '月度增长率(%)', '同比增长率(%)', '预测数量(万台)'],
        top: '23px',
        textStyle: {
          color: '#ffffff',
          fontSize: 14,
          textShadowBlur: 2,
          textShadowColor: 'rgba(0, 0, 0, 0.3)'
        },
        selected: {
          '同比增长率(%)': false, // 默认不显示同比增长率
          '预测数量(万台)': true // 默认显示预测
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '10%', // 增加底部空间以显示旋转的日期标签
        containLabel: true
      },
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100
        },
        {
          type: 'slider',
          start: 0,
          end: 100,
          height: 20,
          bottom: 0,
          textStyle: {
            color: '#ffffff'
          }
        }
      ],
      xAxis: [
        {
          type: 'category',
          data: times.concat(predictedTimes), // Combine actual and predicted times for X-axis
          axisLabel: {
            color: '#ffffff',
            rotate: 45,
            fontSize: 12,
            fontWeight: 'bold',
            textShadowBlur: 5,
            textShadowColor: 'rgba(0, 0, 0, 0.5)',
            interval: 'auto'
          },
          axisPointer: {
            type: 'shadow'
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.3)'
            }
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '充电桩数量',
          min: function (value) {
            return Math.floor(value.min * 0.9); // 保证有一定的下边距
          },
          nameTextStyle: {
            color: '#ffffff',
            fontSize: 14,
            fontWeight: 'bold',
            padding: [0, 0, 0, 5],
            textShadowBlur: 5,
            textShadowColor: 'rgba(0, 0, 0, 0.5)'
          },
          axisLabel: {
            formatter: '{value} 万台',
            color: '#ffffff',
            fontSize: 12,
            fontWeight: 'bold',
            textShadowBlur: 5,
            textShadowColor: 'rgba(0, 0, 0, 0.5)'
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.3)'
            }
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          }
        },
        {
          type: 'value',
          name: '增长率',
          nameTextStyle: {
            color: '#ffffff',
            fontSize: 14,
            fontWeight: 'bold',
            padding: [0, 0, 0, 5],
            textShadowBlur: 5,
            textShadowColor: 'rgba(0, 0, 0, 0.5)'
          },
          axisLabel: {
            formatter: '{value} %',
            color: '#ffffff',
            fontSize: 12,
            fontWeight: 'bold',
            textShadowBlur: 5,
            textShadowColor: 'rgba(0, 0, 0, 0.5)'
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.3)'
            }
          },
          splitLine: {
            show: false
          }
        }
      ],
      series: [
        {
          name: '充电桩数量(万台)',
          type: 'bar',
          data: amounts,
          barWidth: '50%',
          itemStyle: {
            color: '#01c9ff',
            borderRadius: [5, 5, 0, 0]
          },
          animationDuration: 1000,
          animationEasing: 'elasticOut',
          animationDelay: function (idx) {
            return idx * 100;
          }
        },
        {
          name: '月度增长率(%)',
          type: 'line',
          yAxisIndex: 1,
          data: growthRates,
          lineStyle: {
            color: '#ff5a5a',
            width: 3
          },
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: {
            color: '#ff5a5a',
            borderColor: '#fff',
            borderWidth: 2,
            shadowBlur: 5,
            shadowColor: 'rgba(255, 90, 90, 0.5)'
          },
          animationDuration: 1500,
          animationDelay: function (idx) {
            return idx * 50 + 1000;
          }
        },
        {
          name: '同比增长率(%)',
          type: 'line',
          yAxisIndex: 1,
          data: yearlyGrowthRate,
          lineStyle: {
            color: '#ffaa00',
            width: 3,
            type: 'dashed'
          },
          symbol: 'diamond',
          symbolSize: 8,
          itemStyle: {
            color: '#ffaa00',
            borderColor: '#fff',
            borderWidth: 2,
            shadowBlur: 5,
            shadowColor: 'rgba(255, 170, 0, 0.5)'
          },
          animationDuration: 1500,
          animationDelay: function (idx) {
            return idx * 50 + 1500;
          }
        },
        {
          name: '预测数量(万台)',
          type: 'line',
          yAxisIndex: 0, // Use the same Y-axis as the main amounts
          data: new Array(amounts.length).fill(null).concat(predictedAmounts), // Pad with nulls for actual data part
          lineStyle: {
            color: '#28a745', // Green color for prediction
            width: 3,
            type: 'dashed'
          },
          symbol: 'triangle',
          symbolSize: 10,
          itemStyle: {
            color: '#28a745',
            borderColor: '#fff',
            borderWidth: 2,
            shadowBlur: 5,
            shadowColor: 'rgba(40, 167, 69, 0.5)'
          },
          animationDuration: 1500,
          animationDelay: function (idx) {
            // Delay prediction animation until after main data
            return (amounts.length + idx) * 50 + 2000;
          }
        }
      ],
      backgroundColor: 'transparent'
    };

    trendChart.setOption(option);

    // 添加图表交互效果
    trendChart.on('mouseover', { seriesIndex: 0 }, function (params) {
      trendChart.dispatchAction({
        type: 'highlight',
        seriesIndex: 0,
        dataIndex: params.dataIndex
      });

      // 高亮显示当月的增长率点
      trendChart.dispatchAction({
        type: 'highlight',
        seriesIndex: 1,
        dataIndex: params.dataIndex
      });

      // 同比的高亮
      trendChart.dispatchAction({
        type: 'highlight',
        seriesIndex: 2,
        dataIndex: params.dataIndex
      });
    });

    trendChart.on('mouseout', { seriesIndex: 0 }, function (params) {
      trendChart.dispatchAction({
        type: 'downplay',
        seriesIndex: 0,
        dataIndex: params.dataIndex
      });

      trendChart.dispatchAction({
        type: 'downplay',
        seriesIndex: 1,
        dataIndex: params.dataIndex
      });

      trendChart.dispatchAction({
        type: 'downplay',
        seriesIndex: 2,
        dataIndex: params.dataIndex
      });
    });
  }

  // 窗口大小变化时调整图表大小
  window.addEventListener('resize', function () {
    if (mapChart) {
      mapChart.resize();
    }
    if (trendChart) {
      trendChart.resize();
    }
  });
});