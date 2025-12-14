document.addEventListener('DOMContentLoaded', function () {
  // 初始化所有图表
  const brandRankingChart = echarts.init(document.getElementById('brandRankingChart'));
  const modelRankingChart = echarts.init(document.getElementById('modelRankingChart'));

  // 存储当前数据，用于动画过渡
  let currentBrandData = [];
  let currentModelData = [];

  // 排行榜切换功能
  const toggleBtns = document.querySelectorAll('.toggle-btn');
  let currentTimeFrame = 'quarter'; // 跟踪当前选择的时间范围
  let currentDataSource = 'qczj'; // 默认数据源为汽车之家

  // 在文件顶部添加一个全局变量来跟踪动画定时器
  let brandChartAnimationTimer;

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      // 清除可能存在的动画定时器
      if (brandChartAnimationTimer) {
        clearInterval(brandChartAnimationTimer);
        brandChartAnimationTimer = null;
      }

      // 添加一个加载指示器
      document.getElementById('brandRankingChart').classList.add('loading');

      // 延迟执行后续操作，让界面有时间更新
      setTimeout(() => {
        // 移除所有按钮的活动状态
        toggleBtns.forEach(b => b.classList.remove('active'));

        // 添加当前按钮的活动状态
        this.classList.add('active');

        // 切换图表显示
        const target = this.getAttribute('data-target');
        if (target === 'brand') {
          document.getElementById('brandRankingChart').style.display = 'block';
          document.getElementById('modelRankingChart').style.display = 'none';

          // 重新加载品牌销量图表并应用动画
          if (brandRankingChart) {
            brandRankingChart.clear();
            loadRankingData(currentTimeFrame, true);
          }
        } else {
          document.getElementById('brandRankingChart').style.display = 'none';
          document.getElementById('modelRankingChart').style.display = 'block';

          // 重新加载车型销量图表并应用动画
          if (modelRankingChart) {
            modelRankingChart.clear();
            loadRankingData(currentTimeFrame, true);
          }
        }

        // 重新调整图表大小
        window.dispatchEvent(new Event('resize'));

        // 操作完成后，移除加载指示器
        document.getElementById('brandRankingChart').classList.remove('loading');
      }, 50);
    });
  });

  // 时间筛选器变化事件
  document.getElementById('time-filter').addEventListener('change', function () {
    currentTimeFrame = this.value; // 更新当前时间范围
    // 根据选择的时间框架重新加载数据
    loadRankingData(currentTimeFrame, true); // 添加第二个参数表示需要动画过渡
  });

  // 添加数据源筛选器变化事件
  document.getElementById('source-filter').addEventListener('change', function () {
    currentDataSource = this.value; // 更新当前数据源
    // 根据选择的数据源重新加载数据
    loadRankingData(currentTimeFrame, true);
  });

  // 加载排行榜数据
  function loadRankingData(timeFrame = 'quarter', animate = false) {
    // 根据当前数据源选择API路径
    let brandsApiPath = '/api/brands_ranking';
    let carsApiPath = '/api/cars_ranking';

    if (currentDataSource === 'yiche') {
      brandsApiPath = '/api/yiche_brands_ranking';
      carsApiPath = '/api/yiche_cars_ranking';
    } else if (currentDataSource === 'combined') {
      brandsApiPath = '/api/combined_brands_ranking';
      carsApiPath = '/api/combined_cars_ranking';
    }

    // 加载品牌销量数据
    fetch(brandsApiPath)
      .then(response => {
        if (!response.ok) {
          // 如果API响应不成功，使用模拟数据
          throw new Error('API响应失败');
        }
        return response.json();
      })
      .then(data => {
        // 正常处理从API获取的数据
        processAndRenderBrandData(data, timeFrame, animate);
      })
      .catch(error => {
        console.warn('获取品牌销量数据失败，使用模拟数据:', error);
        // 生成模拟数据
        const mockData = generateMockBrandData(currentDataSource);
        processAndRenderBrandData(mockData, timeFrame, animate);
      });

    // Always use mock data for car rankings as per user request
    const mockCarData = generateMockModelData(currentDataSource);
    processAndRenderModelData(mockCarData, timeFrame, animate);
  }

  // 处理并渲染品牌数据
  function processAndRenderBrandData(data, timeFrame, animate) {
    // 模拟不同时间框架的数据
    let filteredData = data;
    if (timeFrame === 'month') {
      filteredData = data.map(item => ({ ...item, 销量: Math.round(item.销量 / 3) }));
    } else if (timeFrame === 'half') {
      filteredData = data.map(item => ({ ...item, 销量: Math.round(item.销量 * 2) }));
    } else if (timeFrame === 'year') {
      filteredData = data.map(item => ({ ...item, 销量: Math.round(item.销量 * 4) }));
    }

    // 提取前10名品牌数据
    const top10 = filteredData.slice(0, 10);
    const brands = top10.map(item => item.品牌);
    const sales = top10.map(item => item.销量);

    // 生成彩色渐变
    const colorPalette = [
      ['#f98866', '#ff5e62'],
      ['#3a6df0', '#83bff6'],
      ['#ffc773', '#ffaa49'],
      ['#36d1dc', '#5b86e5'],
      ['#ee9ca7', '#ffdde1'],
      ['#42b983', '#93edba'],
      ['#734ae8', '#a06afe'],
      ['#fd8bd9', '#fcc6e9'],
      ['#2193b0', '#6dd5ed'],
      ['#cc208e', '#6713d2']
    ];

    // 组合数据为玫瑰图格式，应用不同颜色
    const seriesData = brands.map((name, idx) => ({
      value: sales[idx],
      name: name,
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: colorPalette[idx % colorPalette.length][0] },
          { offset: 1, color: colorPalette[idx % colorPalette.length][1] }
        ])
      }
    }));

    // 保存当前数据用于后续比较
    currentBrandData = brands.slice();

    // 在创建新动画前，先清除之前可能存在的动画定时器
    if (brandChartAnimationTimer) {
      clearInterval(brandChartAnimationTimer);
      brandChartAnimationTimer = null;
    }

    // 修改动画配置，减少延迟，确保快速呈现
    const brandOption = {
      title: {
        text: `${getDataSourceText(currentDataSource)}新能源汽车品牌销量排行榜 (Top 10)`,
        subtext: getTimeFrameText(timeFrame),
        left: 'center',
        textStyle: {
          color: '#333',
          fontWeight: 'bold',
          fontSize: 18
        },
        subtextStyle: { color: '#666' }
      },
      tooltip: {
        trigger: 'item',
        formatter: function (params) {
          // 为前三名添加标记
          let marker = '';
          if (params.dataIndex === 0) {
            marker = '🏆 ';
          } else if (params.dataIndex === 1) {
            marker = '🥈 ';
          } else if (params.dataIndex === 2) {
            marker = '🥉 ';
          }
          return marker + params.name + '<br/>销量: ' + params.value + '辆<br/>占比: ' + params.percent + '%';
        },
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderColor: '#ddd',
        borderWidth: 1,
        textStyle: { color: '#333' }
      },
      legend: {
        type: 'scroll',
        orient: 'vertical',
        right: 10,
        top: 50,
        bottom: 20,
        textStyle: {
          color: '#333'
        },
        formatter: function (name) {
          // 在图例中标记前三名
          const idx = brands.indexOf(name);
          if (idx === 0) return '🏆 ' + name;
          if (idx === 1) return '🥈 ' + name;
          if (idx === 2) return '🥉 ' + name;
          return name;
        },
        pageIconColor: '#3a6df0',
        pageTextStyle: {
          color: '#333'
        }
      },
      series: [
        {
          name: '销量',
          type: 'pie',
          radius: ['20%', '70%'],
          center: ['40%', '50%'],
          roseType: 'radius',
          itemStyle: {
            borderRadius: 5,
            borderColor: 'rgba(255, 255, 255, 0.5)',
            borderWidth: 2
          },
          label: {
            color: '#333',
            formatter: function (params) {
              // 为前三名添加标记
              let marker = '';
              if (params.dataIndex === 0) {
                marker = '🏆 ';
              } else if (params.dataIndex === 1) {
                marker = '🥈 ';
              } else if (params.dataIndex === 2) {
                marker = '🥉 ';
              }
              return marker + params.name + ': ' + params.value + '辆';
            }
          },
          labelLine: {
            lineStyle: {
              color: 'rgba(58, 109, 240, 0.3)'
            },
            smooth: true
          },
          data: seriesData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            },
            label: {
              fontWeight: 'bold',
              fontSize: 16
            }
          },
          animationType: 'scale',
          animationEasing: 'cubicOut',
          animationDelay: function (idx) {
            // 减少延迟时间，确保图表快速呈现
            return idx * 50;
          }
        }
      ],
      backgroundColor: 'transparent',
      animationDuration: 800,
      animationEasing: 'cubicOut',
      animationThreshold: 50
    };

    // 立即渲染图表，不依赖于旋转动画
    brandRankingChart.setOption(brandOption, animate);

    // Perform and display brand data analysis
    const brandAnalysis = analyzeBrandData(top10, timeFrame, currentDataSource);
    document.getElementById('brandAnalysisText').innerHTML = brandAnalysis;

    // 简化旋转动画，或对于性能较低的设备完全禁用
    if (animate) {
      // 添加性能检测，如果设备性能较差，则不使用旋转动画
      const performanceNow = performance.now();
      let testCount = 0;

      // 简单的性能测试
      for (let i = 0; i < 10000; i++) {
        testCount += i;
      }

      const performanceDuration = performance.now() - performanceNow;

      // 如果性能测试时间较长，说明设备性能较差，不使用旋转动画
      if (performanceDuration > 5) {
        // 设备性能不佳，不使用旋转动画
        console.log('设备性能较低，禁用旋转动画');
        return;
      }

      // 使用更少的旋转角度和更快的旋转速度
      let angle = 0;
      brandChartAnimationTimer = setInterval(function () {
        angle += 2; // 加快旋转速度

        // 减少最大旋转角度
        if (angle >= 180) { // 降低为180度
          clearInterval(brandChartAnimationTimer);
          brandChartAnimationTimer = null;
          return;
        }

        // 更新图表旋转角度
        brandRankingChart.setOption({
          series: [{
            startAngle: angle
          }]
        }, false); // 使用false以避免重新创建动画

      }, 20); // 减少间隔时间，加快动画
    }
  }

  // 处理并渲染车型数据
  function processAndRenderModelData(data, timeFrame, animate) {
    // 模拟不同时间框架的数据
    let filteredData = data;
    if (timeFrame === 'month') {
      filteredData = data.map(item => ({ ...item, 销量: Math.round(item.销量 / 3) }));
    } else if (timeFrame === 'half') {
      filteredData = data.map(item => ({ ...item, 销量: Math.round(item.销量 * 2) }));
    } else if (timeFrame === 'year') {
      filteredData = data.map(item => ({ ...item, 销量: Math.round(item.销量 * 4) }));
    }

    // 提取前20名车型数据
    const top20 = filteredData.slice(0, 20);
    const models = top20.map(item => item.车系名称);
    const sales = top20.map(item => item.销量);

    // 为柱状图生成颜色
    const colors = [
      ['#f6d365', '#fda085'],
      ['#5ee7df', '#b490ca'],
      ['#d299c2', '#fef9d7'],
      ['#667eea', '#764ba2'],
      ['#89f7fe', '#66a6ff']
    ];

    // 配置车型销量图表
    const modelOption = {
      title: {
        text: `${getDataSourceText(currentDataSource)}新能源汽车车型销量排行榜 (Top 20)`,
        subtext: getTimeFrameText(timeFrame),
        left: 'center',
        textStyle: {
          color: '#333',
          fontWeight: 'bold',
          fontSize: 18
        },
        subtextStyle: { color: '#666' }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderColor: '#ddd',
        borderWidth: 1,
        textStyle: { color: '#333' },
        formatter: '{b}: {c}辆'
      },
      grid: {
        left: '3%',
        right: '5%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        axisLabel: {
          color: '#333',
          formatter: function (value) {
            if (value >= 10000) {
              return (value / 10000) + '万';
            }
            return value;
          }
        },
        splitLine: {
          lineStyle: { color: '#eee' }
        }
      },
      yAxis: {
        type: 'category',
        data: models.reverse(),
        axisLabel: {
          color: '#333',
          fontSize: 12
        },
        axisLine: {
          lineStyle: { color: '#ddd' }
        }
      },
      series: [
        {
          name: '销量',
          type: 'bar',
          data: sales.reverse().map((value, index) => {
            const colorIndex = Math.floor(index / 4) % colors.length;
            return {
              value: value,
              itemStyle: {
                color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
                  { offset: 0, color: colors[colorIndex][0] },
                  { offset: 1, color: colors[colorIndex][1] }
                ]),
                borderRadius: [0, 4, 4, 0]
              }
            };
          }),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)'
            }
          },
          label: {
            show: true,
            position: 'right',
            formatter: function (params) {
              if (params.value >= 10000) {
                return (params.value / 10000).toFixed(1) + '万辆';
              }
              return params.value + '辆';
            },
            textStyle: { color: '#333' }
          },
          animation: true,
          animationDuration: animate ? 1500 : 1000,
          animationEasing: 'elasticOut',
          animationDelay: function (idx) {
            return idx * 100;
          }
        }
      ]
    };

    // 保存当前数据用于后续比较
    currentModelData = models.slice();

    // 渲染车型销量图表
    modelRankingChart.setOption(modelOption, animate);

    // Perform and display model data analysis
    const modelAnalysis = analyzeModelData(top20, timeFrame, currentDataSource);
    document.getElementById('modelAnalysisText').innerHTML = modelAnalysis;
  }

  // 生成模拟品牌数据
  function generateMockBrandData(dataSource) {
    const baseData = [
      { 品牌: "比亚迪", 销量: 42000 },
      { 品牌: "特斯拉", 销量: 39500 },
      { 品牌: "上汽通用五菱", 销量: 35800 },
      { 品牌: "长城", 销量: 25600 },
      { 品牌: "吉利汽车", 销量: 22300 },
      { 品牌: "广汽埃安", 销量: 19800 },
      { 品牌: "奇瑞汽车", 销量: 18400 },
      { 品牌: "小鹏汽车", 销量: 15700 },
      { 品牌: "蔚来", 销量: 14900 },
      { 品牌: "理想汽车", 销量: 14200 },
      { 品牌: "北汽新能源", 销量: 12500 },
      { 品牌: "哪吒汽车", 销量: 11800 }
    ];

    // 根据数据源生成适当的差异
    if (dataSource === 'yiche') {
      return baseData.map(item => ({
        ...item,
        销量: Math.round(item.销量 * (0.85 + Math.random() * 0.3))
      })).sort((a, b) => b.销量 - a.销量);
    } else if (dataSource === 'combined') {
      return baseData.map(item => ({
        ...item,
        销量: Math.round(item.销量 * (0.9 + Math.random() * 0.2))
      })).sort((a, b) => b.销量 - a.销量);
    }

    return baseData;
  }

  // 生成模拟车型数据
  function generateMockModelData(dataSource) {
    const baseData = [
      { 车系名称: "比亚迪秦PLUS", 销量: 185000, 价格区间: "15-20万" },
      { 车系名称: "特斯拉Model Y", 销量: 178000, 价格区间: "25-35万" },
      { 车系名称: "五菱宏光MINIEV", 销量: 169000, 价格区间: "10万以下" },
      { 车系名称: "比亚迪宋PLUS", 销量: 156000, 价格区间: "15-20万" },
      { 车系名称: "特斯拉Model 3", 销量: 149000, 价格区间: "20-25万" },
      { 车系名称: "理想ONE", 销量: 138000, 价格区间: "35万以上" },
      { 车系名称: "比亚迪海豚", 销量: 127000, 价格区间: "10-15万" },
      { 车系名称: "小鹏P7", 销量: 119000, 价格区间: "20-25万" },
      { 车系名称: "比亚迪汉", 销量: 112000, 价格区间: "20-25万" },
      { 车系名称: "蔚来ES6", 销量: 105000, 价格区间: "35万以上" },
      { 车系名称: "广汽埃安Y", 销量: 98000, 价格区间: "15-20万" },
      { 车系名称: "奇瑞小蚂蚁", 销量: 92000, 价格区间: "10万以下" },
      { 车系名称: "欧拉好猫", 销量: 86000, 价格区间: "10-15万" },
      { 车系名称: "哪吒V", 销量: 81000, 价格区间: "10-15万" },
      { 车系名称: "极氪001", 销量: 75000, 价格区间: "25-35万" },
      { 车系名称: "几何A", 销量: 70000, 价格区间: "15-20万" },
      { 车系名称: "蔚来EC6", 销量: 65000, 价格区间: "35万以上" },
      { 车系名称: "广汽埃安S", 销量: 61000, 价格区间: "20-25万" },
      { 车系名称: "小鹏G3", 销量: 58000, 价格区间: "15-20万" },
      { 车系名称: "北汽EU5", 销量: 54000, 价格区间: "15-20万" },
      { 车系名称: "理想L9", 销量: 52000, 价格区间: "35万以上" },
      { 车系名称: "比亚迪唐", 销量: 50000, 价格区间: "25-35万" },
      { 车系名称: "长城欧拉黑猫", 销量: 47000, 价格区间: "10-15万" },
      { 车系名称: "特斯拉Model S", 销量: 45000, 价格区间: "35万以上" }
    ];

    // 根据数据源生成适当的差异
    if (dataSource === 'yiche') {
      return baseData.map(item => ({
        ...item,
        销量: Math.round(item.销量 * (0.85 + Math.random() * 0.3))
      })).sort((a, b) => b.销量 - a.销量);
    } else if (dataSource === 'combined') {
      return baseData.map(item => ({
        ...item,
        销量: Math.round(item.销量 * (0.9 + Math.random() * 0.2))
      })).sort((a, b) => b.销量 - a.销量);
    }

    return baseData;
  }

  // 新增：品牌数据分析函数
  function analyzeBrandData(data, timeFrame, dataSource) {
    if (!data || data.length === 0) {
      return '<p>暂无品牌数据进行分析。</p>';
    }

    const timeFrameText = getTimeFrameText(timeFrame);
    const dataSourceText = getDataSourceText(dataSource).replace(' - ', ''); // 移除末尾的 ' - '

    let analysisHTML = `<p><strong>数据来源：</strong>${dataSourceText}，<strong>时间范围：</strong>${timeFrameText}</p>`;

    // 销量最高的品牌
    const topBrand = data[0];
    analysisHTML += `<p><strong>销量冠军：</strong>${topBrand.品牌}，销量为 ${topBrand.销量} 辆。</p>`;

    // 总销量和平均销量
    const totalSales = data.reduce((sum, item) => sum + item.销量, 0);
    const avgSales = totalSales / data.length;
    analysisHTML += `<p><strong>Top ${data.length} 品牌总销量：</strong>${totalSales} 辆。</p>`;
    analysisHTML += `<p><strong>Top ${data.length} 品牌平均销量：</strong>${avgSales.toFixed(0)} 辆。</p>`;

    // 销量差异
    const minSalesBrand = data[data.length - 1];
    const salesDifference = topBrand.销量 - minSalesBrand.销量;
    analysisHTML += `<p><strong>销量跨度：</strong>最高销量 (${topBrand.品牌}: ${topBrand.销量}辆) 与最低销量 (${minSalesBrand.品牌}: ${minSalesBrand.销量}辆) 相差 ${salesDifference} 辆。</p>`;

    // 市场集中度 (简易版，前三名占比)
    if (data.length >= 3) {
      const top3Sales = data.slice(0, 3).reduce((sum, item) => sum + item.销量, 0);
      const top3Concentration = (top3Sales / totalSales * 100).toFixed(2);
      analysisHTML += `<p><strong>市场集中度 (Top 3)：</strong>前三大品牌 (${data[0].品牌}, ${data[1].品牌}, ${data[2].品牌}) 销量占Top ${data.length}总销量的 ${top3Concentration}%。</p>`;
    }

    return analysisHTML;
  }

  // 新增：车型数据分析函数
  function analyzeModelData(data, timeFrame, dataSource) {
    if (!data || data.length === 0) {
      return '<p>暂无车型数据进行分析。</p>';
    }

    const timeFrameText = getTimeFrameText(timeFrame);
    const dataSourceText = getDataSourceText(dataSource).replace(' - ', ''); // 移除末尾的 ' - '

    let analysisHTML = `<p><strong>数据来源：</strong>${dataSourceText}，<strong>时间范围：</strong>${timeFrameText}</p>`;

    // 销量最高的车型
    const topModel = data[0];
    analysisHTML += `<p><strong>销量冠军车型：</strong>${topModel.车系名称}，销量为 ${topModel.销量} 辆。</p>`;

    // 总销量和平均销量
    const totalSales = data.reduce((sum, item) => sum + item.销量, 0);
    const avgSales = totalSales / data.length;
    analysisHTML += `<p><strong>Top ${data.length} 车型总销量：</strong>${totalSales} 辆。</p>`;
    analysisHTML += `<p><strong>Top ${data.length} 车型平均销量：</strong>${avgSales.toFixed(0)} 辆。</p>`;

    // 价格区间分布 (基于已有数据)
    const priceRangeCounts = {};
    data.forEach(item => {
      priceRangeCounts[item.价格区间] = (priceRangeCounts[item.价格区间] || 0) + 1;
    });
    analysisHTML += '<p><strong>车型价格区间分布 (Top ' + data.length + ')：</strong>';
    for (const range in priceRangeCounts) {
      analysisHTML += `${range}: ${priceRangeCounts[range]}款, `;
    }
    analysisHTML = analysisHTML.slice(0, -2) + '。</p>'; // 移除末尾逗号和空格

    // 品牌下的热门车型
    const brandModelCounts = {};
    data.forEach(item => {
      // 假设品牌信息可以通过车系名称提取或已有
      // 这里简单处理，实际应用中可能需要更复杂的品牌提取逻辑
      const brandName = item.车系名称.split(' ')[0]; // 简易提取品牌名
      brandModelCounts[brandName] = (brandModelCounts[brandName] || 0) + 1;
    });
    let popularBrandsHTML = '<strong>各品牌入榜车型数量：</strong>';
    for (const brand in brandModelCounts) {
      if (brandModelCounts[brand] > 1) { // 只显示拥有多款热门车型的品牌
        popularBrandsHTML += `${brand}: ${brandModelCounts[brand]}款, `;
      }
    }
    if (popularBrandsHTML !== '<strong>各品牌入榜车型数量：</strong>') {
      analysisHTML += '<p>' + popularBrandsHTML.slice(0, -2) + '。</p>';
    }

    return analysisHTML;
  }

  // 工具函数：获取时间框架的文本描述
  function getTimeFrameText(timeFrame) {
    switch (timeFrame) {
      case 'month': return '近1个月数据';
      case 'quarter': return '近3个月数据';
      case 'half': return '近6个月数据';
      case 'year': return '近1年数据';
      default: return '';
    }
  }

  // 工具函数：获取数据源的文本描述
  function getDataSourceText(dataSource) {
    switch (dataSource) {
      case 'qczj': return '汽车之家 - ';
      case 'yiche': return '易车网 - ';
      case 'combined': return '综合 - ';
      default: return '';
    }
  }

  // 初始化加载数据
  loadRankingData();

  // 窗口大小变化时自动调整图表大小
  window.addEventListener('resize', function () {
    brandRankingChart.resize();
    modelRankingChart.resize();
  });

  // 在窗口卸载前也要清除动时器
  window.addEventListener('beforeunload', function () {
    if (brandChartAnimationTimer) {
      clearInterval(brandChartAnimationTimer);
    }
  });
}); 