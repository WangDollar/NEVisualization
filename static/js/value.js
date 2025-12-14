document.addEventListener('DOMContentLoaded', function () {
  // 初始化保值率图表
  const valueRatioChart = echarts.init(document.getElementById('valueRatioChart'));

  // 获取保值率数据
  fetch('/api/value_ratio')
    .then(response => response.json())
    .then(data => {
      // 按保值率排序
      data.sort((a, b) => parseFloat(b.保值率) - parseFloat(a.保值率));

      // 获取前10的数据
      const top10 = data.slice(0, 10);

      // 提取车型和保值率
      const models = top10.map(item => `${item.品牌} ${item.车型}`);
      const ratios = top10.map(item => parseFloat(item.保值率));

      // 设置一个渐变色数组，从最好到最差
      const colors = [
        '#FFD700', // 金色
        '#C0C0C0', // 银色
        '#CD7F32', // 铜色
        '#FF8C00', // 深橙色
        '#9370DB', // 中紫色
        '#20B2AA', // 浅海绿
        '#3CB371', // 中海绿
        '#6A5ACD', // 板岩蓝
        '#708090', // 板岩灰
        '#778899'  // 亮板岩灰
      ];

      // 设置径向条形图的数据
      const seriesData = models.map((model, index) => {
        return {
          value: ratios[index],
          name: model,
          itemStyle: {
            color: colors[index]
          }
        };
      });

      // 图例数据，按保值率值从高到低排序
      const legendData = models.map((model, index) => ({
        name: model,
        value: ratios[index]
      })).sort((a, b) => b.value - a.value);

      // 计算视觉上的数值放大，使差异更明显
      // 但保持实际显示的值不变
      const visualValues = ratios.map(ratio => {
        // 例如，将70-80的范围放大到50-100的范围
        // 这里使用一个简单的线性变换: newVal = (val - min) / (max - min) * newRange + newMin
        const min = Math.min(...ratios);
        const max = Math.max(...ratios);
        return ((ratio - min) / (max - min) * 50) + 50; // 变换到50-100范围
      });

      // 配置径向条形图
      const option = {
        title: {
          text: '新能源汽车保值率排行榜 (Top 10) - 深度分析与价值挖掘',
          left: 'center',
          top: '10px',
          textStyle: {
            color: '#333',
            fontWeight: 'bold',
            fontSize: 18
          }
        },
        tooltip: {
          trigger: 'item',
          formatter: function (params) {
            let marker = '';
            if (params.dataIndex === 0) marker = '🥇 ';
            if (params.dataIndex === 1) marker = '🥈 ';
            if (params.dataIndex === 2) marker = '🥉 ';
            return marker + params.name + '<br/>保值率: ' + ratios[params.dataIndex] + '%';
          }
        },
        legend: {
          orient: 'vertical',
          right: '5%',
          top: 'center',
          data: legendData.map(item => item.name),
          textStyle: {
            color: '#333'
          },
          formatter: function (name) {
            const item = legendData.find(item => item.name === name);
            return item ? `${name}: ${item.value}%` : name;
          }
        },
        angleAxis: {
          max: 100,
          startAngle: 90,
          splitLine: {
            show: false
          },
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            show: false
          }
        },
        radiusAxis: {
          type: 'category',
          data: models,
          z: 10,
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            interval: 0,
            margin: 15,
            fontSize: 12,
            color: '#333',
            formatter: function (value, index) {
              // 为前三名添加奖牌图标
              if (index === 0) return '🥇 ' + value;
              if (index === 1) return '🥈 ' + value;
              if (index === 2) return '🥉 ' + value;
              return value;
            }
          }
        },
        polar: {
          radius: ['15%', '80%']
        },
        series: [{
          type: 'bar',
          data: models.map((model, index) => ({
            value: visualValues[index], // 使用视觉值来展示
            name: model,
            itemStyle: {
              color: colors[index]
            }
          })),
          coordinateSystem: 'polar',
          barWidth: 20,
          barGap: '-100%',
          animation: true,
          animationDelay: function (idx) {
            return idx * 200;
          },
          animationDuration: 1000,
          animationEasing: 'elasticOut',
          label: {
            show: true,
            position: 'middle',
            formatter: function (params) {
              // 显示真实的保值率值
              return ratios[params.dataIndex] + '%';
            },
            fontSize: 12,
            fontWeight: 'bold',
            color: '#fff',
            textShadow: '0 0 3px rgba(0,0,0,0.5)'
          },
          emphasis: {
            focus: 'series',
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }],
        backgroundColor: 'transparent'
      };

      // 渲染图表
      valueRatioChart.setOption(option);

      // 添加鼠标悬停高亮与旋转交互
      let currentIndex = -1;
      setInterval(function () {
        // 高亮效果轮换
        currentIndex = (currentIndex + 1) % models.length;
        valueRatioChart.dispatchAction({
          type: 'highlight',
          seriesIndex: 0,
          dataIndex: currentIndex
        });

        // 500毫秒后取消高亮
        setTimeout(function () {
          valueRatioChart.dispatchAction({
            type: 'downplay',
            seriesIndex: 0,
            dataIndex: currentIndex
          });
        }, 500);
      }, 2000);

      // --- Detailed Data Analysis & Display ---
      performAndDisplayAnalysis(data);

    })
    .catch(error => console.error('获取保值率数据失败:', error));

  // 窗口大小变化时调整图表大小
  window.addEventListener('resize', function () {
    valueRatioChart.resize();
  });

  // 为图表添加交互事件
  valueRatioChart.on('click', function (params) {
    // 点击显示更详细的信息
    if (params.componentType === 'series') {
      // 创建动画效果
      valueRatioChart.dispatchAction({
        type: 'highlight',
        seriesIndex: 0,
        dataIndex: params.dataIndex
      });

      // 这里可以实现进一步的交互，如显示详细信息等
      // 例如，可以在图表下方或侧边显示一个详细信息面板
      //   showDetailedInfo(params.name, params.value, data[params.dataIndex]); // 假设有这样一个函数
      console.log('点击了:', params.name, params.value, '可以进一步分析:', data[params.dataIndex]);
    }
  });

  function calculateQuartiles(arr) {
    const sortedArr = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sortedArr.length / 2);
    const q1 = calculateMedian(sortedArr.slice(0, mid));
    const q3 = calculateMedian(sortedArr.slice(sortedArr.length % 2 === 0 ? mid : mid + 1));
    return { q1, q3 };
  }

  function calculateMedian(arr) {
    const sortedArr = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sortedArr.length / 2);
    return sortedArr.length % 2 !== 0 ? sortedArr[mid] : (sortedArr[mid - 1] + sortedArr[mid]) / 2;
  }

  function performAndDisplayAnalysis(allData) {
    if (!allData || allData.length === 0) {
      console.warn('No data available for analysis.');
      return;
    }

    const allRatios = allData.map(item => parseFloat(item.保值率));

    // 1. Overall Statistics Analysis
    const totalRatioSum = allRatios.reduce((sum, ratio) => sum + ratio, 0);
    const averageRatio = totalRatioSum / allRatios.length;
    const medianRatio = calculateMedian(allRatios);
    const minRatio = Math.min(...allRatios);
    const maxRatio = Math.max(...allRatios);
    const { q1, q3 } = calculateQuartiles(allRatios);

    const overallStatsContainer = document.getElementById('overallStatsContainer');
    overallStatsContainer.innerHTML = `
      <p><strong>平均保值率:</strong> ${averageRatio.toFixed(2)}%</p>
      <p><strong>保值率中位数:</strong> ${medianRatio.toFixed(2)}%</p>
      <p><strong>最高保值率:</strong> ${maxRatio.toFixed(2)}%</p>
      <p><strong>最低保值率:</strong> ${minRatio.toFixed(2)}%</p>
      <p><strong>第一四分位数 (Q1):</strong> ${q1.toFixed(2)}% (25%的车辆保值率低于此值)</p>
      <p><strong>第三四分位数 (Q3):</strong> ${q3.toFixed(2)}% (75%的车辆保值率低于此值)</p>
      <p><strong>数据点总数:</strong> ${allRatios.length} 款车型</p>
    `;

    // 2. Brand-Level Analysis
    const brandPerformance = {};
    allData.forEach(item => {
      const brand = item.品牌;
      const ratio = parseFloat(item.保值率);
      if (!brandPerformance[brand]) {
        brandPerformance[brand] = { totalRatio: 0, count: 0, models: [], ratios: [] };
      }
      brandPerformance[brand].totalRatio += ratio;
      brandPerformance[brand].count++;
      brandPerformance[brand].models.push({ model: item.车型, ratio: ratio });
      brandPerformance[brand].ratios.push(ratio);
    });

    const brandAnalysisContainer = document.getElementById('brandAnalysisContainer');
    let brandHtml = '<ul>';
    console.log('\n--- 品牌保值率表现 ---');
    const sortedBrands = Object.keys(brandPerformance).sort((a, b) => {
      const avgA = brandPerformance[a].totalRatio / brandPerformance[a].count;
      const avgB = brandPerformance[b].totalRatio / brandPerformance[b].count;
      return avgB - avgA; // Sort by average ratio descending
    });

    sortedBrands.forEach(brand => {
      const brandData = brandPerformance[brand];
      // Only display brands with more than 1 model for this analysis
      if (brandData.count > 2) {
        const avgBrandRatio = brandData.totalRatio / brandData.count;
        const medianBrandRatio = calculateMedian(brandData.ratios);
        const minBrandRatio = Math.min(...brandData.ratios);
        const maxBrandRatio = Math.max(...brandData.ratios);

        console.log(`${brand}: 平均保值率 ${avgBrandRatio.toFixed(2)}% (共 ${brandData.count} 款车型, 中位数: ${medianBrandRatio.toFixed(2)}%)`);
        brandHtml += `
          <li>
            <strong>${brand}</strong> (共 ${brandData.count} 款车型):
            <ul>
              <li>平均保值率: ${avgBrandRatio.toFixed(2)}%</li>
              <li>保值率中位数: ${medianBrandRatio.toFixed(2)}%</li>
              <li>旗下车型最高保值率: ${maxBrandRatio.toFixed(2)}%</li>
              <li>旗下车型最低保值率: ${minBrandRatio.toFixed(2)}%</li>
            </ul>
          </li>
        `;
      }
    });
    brandHtml += '</ul>';
    brandAnalysisContainer.innerHTML = brandHtml;

    // --- Fetch and display correlation heatmap ---
    fetchCorrelationDataAndDrawHeatmap();
  }

  function fetchCorrelationDataAndDrawHeatmap() {
    fetch('/static/data/vehicle_correlation_data.json')
      .then(response => response.json())
      .then(correlationData => {
        if (!correlationData || correlationData.length === 0) {
          console.warn('Correlation data is empty.');
          return;
        }
        drawCorrelationHeatmap(correlationData);
      })
      .catch(error => console.error('获取车辆特征相关性数据失败:', error));
  }

  function calculatePearsonCorrelation(arrX, arrY) {
    if (arrX.length !== arrY.length || arrX.length === 0) {
      return 0; // Or throw error
    }
    const n = arrX.length;
    const sumX = arrX.reduce((acc, val) => acc + val, 0);
    const sumY = arrY.reduce((acc, val) => acc + val, 0);
    const sumXY = arrX.reduce((acc, val, i) => acc + val * arrY[i], 0);
    const sumX2 = arrX.reduce((acc, val) => acc + val * val, 0);
    const sumY2 = arrY.reduce((acc, val) => acc + val * val, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

    if (denominator === 0) {
      return 0; // Avoid division by zero; implies no linear correlation or one variable is constant
    }
    return numerator / denominator;
  }

  function drawCorrelationHeatmap(data) {
    const features = [
      { key: 'original_price_cny', name: '原价 (万)' },
      { key: 'battery_capacity_kwh', name: '电池容量 (kWh)' },
      { key: 'vehicle_age_years', name: '车龄 (年)' },
      { key: 'range_km', name: '续航里程 (km)' },
      { key: 'residual_value_1yr_pct', name: '1年保值率 (%)' },
      { key: 'residual_value_3yr_pct', name: '3年保值率 (%)' },
      { key: 'residual_value_5yr_pct', name: '5年保值率 (%)' }
    ];

    const featureValues = {};
    features.forEach(f => {
      featureValues[f.key] = data.map(item => {
        if (f.key === 'original_price_cny') return item[f.key] / 10000; // Convert to 万 for display/analysis
        return item[f.key];
      });
    });

    const correlationMatrix = [];
    const featureNames = features.map(f => f.name);

    for (let i = 0; i < features.length; i++) {
      for (let j = 0; j < features.length; j++) {
        const f1Key = features[i].key;
        const f2Key = features[j].key;
        const correlation = calculatePearsonCorrelation(featureValues[f1Key], featureValues[f2Key]);
        correlationMatrix.push([i, j, parseFloat(correlation.toFixed(2))]);
      }
    }

    const heatmapChart = echarts.init(document.getElementById('correlationHeatmapContainer'));
    const option = {
      title: {
        text: '车辆特征与保值率相关性热力图',
        left: 'center',
        textStyle: {
          color: '#333',
          fontWeight: 'bold',
          fontSize: 18
        }
      },
      tooltip: {
        position: 'top',
        formatter: function (params) {
          return `${featureNames[params.data[0]]} 与 ${featureNames[params.data[1]]}<br/>相关系数: ${params.data[2]}`;
        }
      },
      grid: {
        height: '70%',
        top: '10%',
        left: '15%',
        right: '10%'
      },
      xAxis: {
        type: 'category',
        data: featureNames,
        splitArea: {
          show: true
        },
        axisLabel: {
          rotate: 45,
          interval: 0
        }
      },
      yAxis: {
        type: 'category',
        data: featureNames,
        splitArea: {
          show: true
        },
        axisLabel: {
          interval: 0
        }
      },
      visualMap: {
        min: -1,
        max: 1,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '2%',
        inRange: {
          color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026']
        },
        textStyle: { color: '#333' }
      },
      series: [{
        name: '相关性分析',
        type: 'heatmap',
        data: correlationMatrix,
        label: {
          show: true,
          formatter: function (params) {
            return params.value[2];
          },
          color: '#fff',
          textShadowColor: 'rgba(0, 0, 0, 0.5)',
          textShadowBlur: 2
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }]
    };
    heatmapChart.setOption(option);
    window.addEventListener('resize', function () {
      heatmapChart.resize();
    });

    displayHeatmapAnalysis(correlationMatrix, featureNames);
  }

  function displayHeatmapAnalysis(correlationMatrix, featureNames) {
    const analysisContainer = document.createElement('div');
    analysisContainer.id = 'heatmapAnalysisContainer';
    analysisContainer.className = 'analysis-container'; // Reuse existing class for styling

    let analysisHTML = '<h4>热力图解读与分析</h4>';
    // analysisHTML += '<p>此热力图展示了不同车辆特征之间的皮尔逊相关系数。相关系数范围从-1到+1：</p>';
    // analysisHTML += '<ul>';
    // analysisHTML += '<li><strong>接近 +1 (暖色调，如红色/橙色):</strong> 表示强正相关。当一个特征值增加时，另一个特征值也倾向于增加。</li>';
    // analysisHTML += '<li><strong>接近 -1 (冷色调，如蓝色):</strong> 表示强负相关。当一个特征值增加时，另一个特征值倾向于减少。</li>';
    // analysisHTML += '<li><strong>接近 0 (中性色调，如黄色/白色):</strong> 表示弱相关或无线性相关。两个特征值的变化之间没有明显趋势。</li>';
    // analysisHTML += '</ul>';
    // analysisHTML += '<p><strong>关键洞察:</strong></p>';
    // analysisHTML += '<ul>';

    // Example of how to access specific correlations, e.g., original price vs 1-year residual value
    // Find indices for '原价 (万)' and '1年保值率 (%)'
    const priceIndex = featureNames.indexOf('原价 (万)');
    const rv1yrIndex = featureNames.indexOf('1年保值率 (%)');
    const rv3yrIndex = featureNames.indexOf('3年保值率 (%)');
    const rv5yrIndex = featureNames.indexOf('5年保值率 (%)');
    const ageIndex = featureNames.indexOf('车龄 (年)');
    const rangeIndex = featureNames.indexOf('续航里程 (km)');
    const batteryIndex = featureNames.indexOf('电池容量 (kWh)');

    // Helper function to find correlation value
    const getCorrelation = (idx1, idx2) => {
      const found = correlationMatrix.find(item => (item[0] === idx1 && item[1] === idx2) || (item[0] === idx2 && item[1] === idx1));
      return found ? found[2] : null;
    };

    if (priceIndex !== -1 && rv1yrIndex !== -1) {
      const correlation = getCorrelation(priceIndex, rv1yrIndex);
      if (correlation !== null) {
        analysisHTML += `<li>观察到<strong>原价</strong>与<strong>1年保值率</strong>之间的相关系数为 ${correlation}。这表明 ${interpretCorrelation(correlation, "原价", "1年保值率")}</li>`;
      }
    }
    if (ageIndex !== -1 && rv3yrIndex !== -1) {
      const correlation = getCorrelation(ageIndex, rv3yrIndex);
      if (correlation !== null) {
        analysisHTML += `<li><strong>车龄</strong>与<strong>3年保值率</strong>的相关系数为 ${correlation}。通常，车龄越大，保值率越低，呈现负相关。</li>`;
      }
    }
    if (rangeIndex !== -1 && rv1yrIndex !== -1) {
      const correlation = getCorrelation(rangeIndex, rv1yrIndex);
      if (correlation !== null) {
        analysisHTML += `<li><strong>续航里程</strong>与<strong>1年保值率</strong>的相关系数为 ${correlation}。较高的续航里程通常被认为是正面因素，可能与较高的保值率正相关。</li>`;
      }
    }
    if (batteryIndex !== -1 && rv1yrIndex !== -1) {
      const correlation = getCorrelation(batteryIndex, rv1yrIndex);
      if (correlation !== null) {
        analysisHTML += `<li><strong>电池容量</strong>与<strong>1年保值率</strong>的相关系数为 ${correlation}。更大的电池容量可能被视为优势，可能对保值率有积极影响。</li>`;
      }
    }

    analysisHTML += '<li>热力图对角线上的值为1 (深红色)，因为每个特征与其自身总是完全正相关的。</li>';
    analysisHTML += '<li>请注意，相关性并不等同于因果关系。这些数值仅表示特征间变化的关联程度。</li>';
    analysisHTML += '</ul>';
    analysisHTML += '<p><em>进一步的分析可以结合领域知识，深入探究这些相关性背后的具体原因，例如市场偏好、技术进步对旧车型价值的影响、特定品牌策略等。</em></p>';


    analysisContainer.innerHTML = analysisHTML;

    // Insert the analysis container after the heatmap container
    const heatmapElement = document.getElementById('correlationHeatmapContainer');
    if (heatmapElement && heatmapElement.parentNode) {
      heatmapElement.parentNode.insertBefore(analysisContainer, heatmapElement.nextSibling);
    } else {
      // Fallback if the heatmap container is not found or has no parent
      document.body.appendChild(analysisContainer);
    }
  }

  function interpretCorrelation(value, feature1, feature2) {
    if (value > 0.7) return ` ${feature1}和 ${feature2}之间存在强正相关关系。`;
    if (value > 0.3) return ` ${feature1}和 ${feature2}之间存在中等程度的正相关关系。`;
    if (value > 0) return ` ${feature1}和 ${feature2}之间存在弱正相关关系。`;
    if (value < -0.7) return ` ${feature1}和 ${feature2}之间存在强负相关关系。`;
    if (value < -0.3) return ` ${feature1}和 ${feature2}之间存在中等程度的负相关关系。`;
    if (value < 0) return ` ${feature1}和 ${feature2}之间存在弱负相关关系。`;
    return ` ${feature1}和 ${feature2}之间几乎没有线性相关关系。`;
  }

});