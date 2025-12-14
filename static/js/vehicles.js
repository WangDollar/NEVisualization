document.addEventListener('DOMContentLoaded', function () {
  let vehiclesData = [];
  let filteredVehicles = [];
  const vehicleCards = document.getElementById('vehicleCards');
  const brandFilter = document.getElementById('brandFilter');
  const priceFilter = document.getElementById('priceFilter');
  const typeFilter = document.getElementById('typeFilter');
  const globalSearchInput = document.getElementById('globalSearchInput');
  const vehicleDetailSection = document.getElementById('vehicleDetailSection');
  const vehicleDetail = document.getElementById('vehicleDetail');

  // 更新对比相关变量
  const compareSection = document.getElementById('compareSection');
  const compareVehicle1 = document.getElementById('compareVehicle1');
  const compareVehicle2 = document.getElementById('compareVehicle2');
  const compareVehicle3 = document.getElementById('compareVehicle3');
  const compareVehicle4 = document.getElementById('compareVehicle4');
  const compareTableBody = document.getElementById('compareTableBody');
  const vehicle1Name = document.getElementById('vehicle1Name');
  const vehicle2Name = document.getElementById('vehicle2Name');
  const vehicle3Name = document.getElementById('vehicle3Name');
  const vehicle4Name = document.getElementById('vehicle4Name');
  const analysisOutput = document.getElementById('analysisOutput');
  let compareChart = null;
  let selectedVehicles = [];

  // Parallel Coordinates Plot variables
  let parallelCoordinatesChartInstance = null;
  const parallelChartContainerId = 'parallelCoordinatesChart';

  // 弹出窗口相关变量
  const detailPopup = document.getElementById('vehicleDetailPopup');
  const popupVehicleDetail = document.getElementById('popupVehicleDetail');
  const closePopup = document.querySelector('.close-popup');

  const EMPTY_IMAGE_BASE64 = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  const DEFAULT_IMAGE_URL = "https://g.autoimg.cn/@img/car3/cardfs/series/g30/M07/90/AD/0x320_c48_autohomecar__ChwFlGJnxlqAUN1wAAEBojze-N4061.png";

  // Debounce function
  function debounce(func, delay) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), delay);
    };
  }

  // 关闭弹出窗口
  if (closePopup) {
    closePopup.addEventListener('click', function () {
      detailPopup.style.display = 'none';
    });
  }

  // 点击弹出窗口外部关闭
  window.addEventListener('click', function (event) {
    if (event.target === detailPopup) {
      detailPopup.style.display = 'none';
    }
  });

  // 加载车型信息数据
  fetch('/api/info_with_specs')
    .then(response => response.json())
    .then(data => {
      vehiclesData = data;
      filteredVehicles = [...vehiclesData];

      // 修改品牌提取逻辑 - 直接提取车型名称的前两个字符作为品牌
      const brands = [...new Set(vehiclesData.map(vehicle => vehicle.车型.substring(0, 2)))];
      const energyTypes = [...new Set(vehiclesData.map(vehicle => vehicle.能源类型))];

      // 填充筛选器选项
      brands.forEach(brand => {
        const option = document.createElement('option');
        option.value = brand;
        option.textContent = brand;
        brandFilter.appendChild(option);
      });

      energyTypes.forEach(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        typeFilter.appendChild(option);
      });

      // Initial application of filters and render
      applyAllFilters();
      refreshDisplayedCards();

      // 添加筛选器事件监听器 (will call new functions)
      brandFilter.addEventListener('change', () => { applyAllFilters(); refreshDisplayedCards(); });
      priceFilter.addEventListener('change', () => { applyAllFilters(); refreshDisplayedCards(); });
      typeFilter.addEventListener('change', () => { applyAllFilters(); refreshDisplayedCards(); });

      // Add event listener for global search input
      if (globalSearchInput) {
        globalSearchInput.addEventListener('input', debounce(function () {
          const contentSection = document.querySelector('.content-section');
          if (contentSection.style.display !== 'none' || compareSection.style.display !== 'none') {
            applyAllFilters();
            refreshDisplayedCards();
          }
        }, 300));

        globalSearchInput.addEventListener('keypress', function (event) {
          if (event.key === 'Enter') {
            event.preventDefault();
            const contentSection = document.querySelector('.content-section');
            if (contentSection.style.display !== 'none' || compareSection.style.display !== 'none') {
              applyAllFilters();
              refreshDisplayedCards();
            }
          }
        });
      }
    })
    .catch(error => console.error('获取车型数据失败:', error));

  // 修改渲染车型卡片函数，确保正确的按钮样式
  function renderVehicleCards(vehicles) {
    if (!vehicleCards) return;
    vehicleCards.innerHTML = '';

    vehicles.forEach(vehicle => {
      // 处理价格显示
      let priceDisplay = '';
      if (vehicle.价格 && String(vehicle.价格).includes('-')) {
        priceDisplay = `¥${vehicle.价格}万`;
      } else if (vehicle.价格) {
        priceDisplay = `¥${vehicle.价格}万`;
      } else {
        priceDisplay = '暂无价格';
      }

      const imageUrl = (vehicle.图片链接 && vehicle.图片链接 !== EMPTY_IMAGE_BASE64) ? vehicle.图片链接 : DEFAULT_IMAGE_URL;
      const rating = vehicle.口碑 ? parseFloat(vehicle.口碑).toFixed(1) : '暂无评分';

      const card = document.createElement('div');
      card.className = 'vehicle-card';
      card.innerHTML = `
        <div class="vehicle-image">
          <img src="${imageUrl}" alt="${vehicle.车型}" onerror="this.src='https://via.placeholder.com/300x200?text=加载失败'">
        </div>
        <div class="vehicle-info">
          <h3>${vehicle.车型}</h3>
          <div class="vehicle-meta">
            <span class="vehicle-price">${priceDisplay}</span>
            <span class="vehicle-rating">评分: ${rating}/5.0</span>
          </div>
          <div class="vehicle-specs">
            <span>${vehicle.级别 || '未知级别'}</span>
            <span>${vehicle.能源类型 || '未知能源类型'}</span>
          </div>
          <div class="vehicle-buttons">
            <button class="content-button status-button view-details" data-id="${vehicle.dat_series_id || ''}">查看详情</button>
            <button class="content-button compare-button" data-id="${vehicle.dat_series_id || ''}">加入对比</button>
          </div>
        </div>
      `;

      vehicleCards.appendChild(card);

      // 为详情按钮添加点击事件
      const detailButton = card.querySelector('.view-details');
      detailButton.addEventListener('click', function () {
        showVehicleDetail(vehicle);
      });

      // 为对比按钮添加点击事件
      const compareButton = card.querySelector('.compare-button');
      compareButton.addEventListener('click', function (e) {
        e.stopPropagation();
        addToCompare(vehicle);
      });
    });
  }

  // 修改弹出式详情显示
  function showVehicleDetail(vehicle) {
    if (!vehicle) return;

    // 确保弹窗元素存在
    if (!detailPopup || !popupVehicleDetail) {
      console.error('弹窗元素不存在');
      return;
    }

    // 提取关键参数，处理空值
    const price = vehicle.价格 ? `¥${vehicle.价格}万` : '暂无价格';
    const rating = vehicle.口碑 ? `${parseFloat(vehicle.口碑).toFixed(1)}/5.0` : '暂无评分';
    const imageUrl = (vehicle.图片链接 && vehicle.图片链接 !== EMPTY_IMAGE_BASE64) ? vehicle.图片链接 : DEFAULT_IMAGE_URL;

    // 填充弹出窗口内容
    popupVehicleDetail.innerHTML = `
      <div class="vehicle-detail-header">
        <div class="vehicle-detail-image">
          <img src="${imageUrl}" alt="${vehicle.车型}" onerror="this.src='https://via.placeholder.com/600x400?text=加载失败'">
        </div>
        <div class="vehicle-detail-info">
          <h2>${vehicle.车型}</h2>
          <div class="detail-meta">
            <div class="detail-price">价格: ${price}</div>
            <div class="detail-rating">评分: ${rating}</div>
          </div>
          <div class="detail-basic">
            <div class="detail-item">
              <div class="detail-label">品牌</div>
              <div class="detail-value">${vehicle.品牌 || vehicle.车型.split(' ')[0] || '暂无数据'}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">能源类型</div>
              <div class="detail-value">${vehicle.能源类型 || '暂无数据'}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">级别</div>
              <div class="detail-value">${vehicle.级别 || '暂无数据'}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">变速箱</div>
              <div class="detail-value">${vehicle.变速箱 || '暂无数据'}</div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="vehicle-detail-content">
        <h3>车型规格参数</h3>
        <div class="specs-container">
          <div class="spec-item">
            <div class="spec-label">NEDC续航里程</div>
            <div class="spec-value">${vehicle.NEDC续航里程 || '暂无数据'}</div>
          </div>
          <div class="spec-item">
            <div class="spec-label">最大功率</div>
            <div class="spec-value">${vehicle.最大功率 || '暂无数据'}</div>
          </div>
          <div class="spec-item">
            <div class="spec-label">最大扭矩</div>
            <div class="spec-value">${vehicle.最大扭矩 || '暂无数据'}</div>
          </div>
          <div class="spec-item">
            <div class="spec-label">电池容量</div>
            <div class="spec-value">${vehicle.电池容量 || '暂无数据'}</div>
          </div>
          <div class="spec-item">
            <div class="spec-label">官方0-100km/h加速</div>
            <div class="spec-value">${vehicle.官方0_100km_h加速 || '暂无数据'}</div>
          </div>
          <div class="spec-item">
            <div class="spec-label">最高车速</div>
            <div class="spec-value">${vehicle.最高车速 || '暂无数据'}</div>
          </div>
          <div class="spec-item">
            <div class="spec-label">整备质量</div>
            <div class="spec-value">${vehicle.整备质量 || '暂无数据'}</div>
          </div>
          <div class="spec-item">
            <div class="spec-label">长宽高</div>
            <div class="spec-value">${vehicle.长宽高 || '暂无数据'}</div>
          </div>
          <div class="spec-item">
            <div class="spec-label">轴距</div>
            <div class="spec-value">${vehicle.轴距 || '暂无数据'}</div>
          </div>
        </div>
      </div>
      
      <div class="detail-actions">
        <button class="content-button status-button add-to-compare-btn">加入对比</button>
      </div>
    `;

    // 显示弹窗
    detailPopup.style.display = 'block';

    // 为弹窗中的加入对比按钮添加事件监听
    const addToCompareBtn = popupVehicleDetail.querySelector('.add-to-compare-btn');
    if (addToCompareBtn) {
      addToCompareBtn.addEventListener('click', function () {
        addToCompare(vehicle);
        detailPopup.style.display = 'none'; // 添加后关闭弹窗
      });
    }
  }

  // 修改添加到对比函数，支持4辆车
  function addToCompare(vehicle) {
    // 如果已经选择了四个车型，提示用户
    if (selectedVehicles.length >= 4) {
      alert('最多只能对比4款车型，请先清除一些选择');
      return;
    }

    // 添加到已选车型
    selectedVehicles.push(vehicle);

    // 更新UI
    updateSelectedVehiclesUI();

    // 如果是在对比页面，则更新图表
    if (compareSection.style.display === 'block') {
      updateCompareChart();
      updateParallelCoordinatesChart();
    }
  }

  // 更新对比车型UI
  function updateSelectedVehiclesUI() {
    // 获取所有车型选择区域
    const vehicleContainers = [
      compareVehicle1,
      compareVehicle2,
      compareVehicle3,
      compareVehicle4
    ];

    // 清空所有选择区域
    vehicleContainers.forEach((container, index) => {
      if (index < selectedVehicles.length) {
        const vehicle = selectedVehicles[index];

        container.innerHTML = `
          <div class="vehicle-compare-card">
            <button class="clear-vehicle" data-index="${index}">×</button>
            <div class="vehicle-compare-header">
              <div class="vehicle-compare-image">
                <img src="${(vehicle.图片链接 && vehicle.图片链接 !== EMPTY_IMAGE_BASE64) ? vehicle.图片链接 : DEFAULT_IMAGE_URL}" 
                     alt="${vehicle.车型}" 
                     onerror="this.src='https://via.placeholder.com/80x60?text=加载失败'">
              </div>
              <div class="vehicle-compare-info">
                <div class="vehicle-compare-name">${vehicle.车型}</div>
                <div>${vehicle.价格 ? `¥${vehicle.价格}万` : '暂无价格'}</div>
              </div>
            </div>
            <div class="vehicle-compare-specs">
              <div class="vehicle-compare-spec">
                <span class="spec-name">能源类型</span>
                <span class="spec-value">${vehicle.能源类型 || '暂无'}</span>
              </div>
              <div class="vehicle-compare-spec">
                <span class="spec-name">续航里程</span>
                <span class="spec-value">${vehicle.NEDC续航里程 || '暂无'}</span>
              </div>
            </div>
          </div>
        `;
      } else {
        container.innerHTML = `<div class="empty-selection">请选择第${index + 1}个车型</div>`;
      }
    });

    // 更新表格标题
    if (vehicle1Name) {
      vehicle1Name.textContent = selectedVehicles.length > 0 ? selectedVehicles[0].车型 : '车型1';
    }
    if (vehicle2Name) {
      vehicle2Name.textContent = selectedVehicles.length > 1 ? selectedVehicles[1].车型 : '车型2';
    }
    if (vehicle3Name) {
      vehicle3Name.textContent = selectedVehicles.length > 2 ? selectedVehicles[2].车型 : '车型3';
    }
    if (vehicle4Name) {
      vehicle4Name.textContent = selectedVehicles.length > 3 ? selectedVehicles[3].车型 : '车型4';
    }
  }

  // 更新雷达图，支持多车型对比
  function updateCompareChart() {
    if (!analysisOutput) {
      console.error("Analysis output element not found.");
      return;
    }

    if (selectedVehicles.length < 2) {
      if (compareChart) {
        compareChart.clear();
      }
      compareTableBody.innerHTML = '';
      if (analysisOutput) {
        analysisOutput.innerHTML = '<p>请至少选择两款车型进行对比分析。</p>';
      }
      return;
    }

    if (!compareChart) {
      compareChart = echarts.init(document.getElementById('compareChart'));
    }

    // 准备雷达图数据
    const indicators = [
      { name: 'CLTC纯电续航里程', max: 700 },
      { name: '最大功率', max: 250 },
      { name: '最高车速', max: 200 },
      { name: '官方0-100km/h加速', max: 30 },
      { name: '整备质量', max: 6000 }
    ];

    const series = [];
    const colors = [
      ['rgba(58, 109, 240, 0.8)', 'rgba(58, 109, 240, 0.1)'],
      ['rgba(214, 53, 91, 0.8)', 'rgba(214, 53, 91, 0.1)'],
      ['rgba(42, 193, 145, 0.8)', 'rgba(42, 193, 145, 0.1)'],
      ['rgba(242, 154, 46, 0.8)', 'rgba(242, 154, 46, 0.1)']
    ];

    selectedVehicles.forEach((vehicle, index) => {
      const range = parseFloat(vehicle.CLTC纯电续航里程) || 0;
      const power = parseFloat(vehicle.最大功率) || 0;
      const speed = parseFloat(vehicle.最高车速) || 0;

      // 对于加速时间和整备质量，我们需要转换数值，使得"值越小越好"转为"值越大越好"
      // 可以用最大值减去当前值，或者使用倒数(1/x)
      // 如果加速时间为0，设为0避免除以0错误
      const accel = parseFloat(vehicle['官方0-100km/h加速']) || 0;
      // 转换加速时间：值越小越好 -> 值越大越好
      const accelScore = accel === 0 ? 0 : indicators[3].max - accel;

      // 同样处理整备质量
      const weight = parseFloat(vehicle.整备质量) || 0;
      // 转换整备质量：值越小越好 -> 值越大越好
      const weightScore = weight === 0 ? 0 : indicators[4].max - weight;

      series.push({
        value: [range, power, speed, accelScore, weightScore], // 使用转换后的分数
        name: vehicle.车型,
        areaStyle: {
          color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
            {
              color: colors[index][0],
              offset: 0
            },
            {
              color: colors[index][1],
              offset: 1
            }
          ])
        },
        lineStyle: {
          width: 2
        }
      });
    });

    // 配置雷达图选项，增强文字可读性
    const option = {
      title: {
        text: '车型性能对比',
        textStyle: {
          color: 'var(--theme-color)',
          fontSize: 18
        }
      },
      tooltip: {
        trigger: 'item'
      },
      legend: {
        data: selectedVehicles.map(v => v.车型),
        bottom: 0,
        textStyle: {
          color: 'var(--theme-color)',
          fontSize: 14
        }
      },
      radar: {
        indicator: indicators,
        radius: '65%',
        center: ['50%', '50%'],
        name: {
          textStyle: {
            color: 'var(--theme-color)',
            fontSize: 16,
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: 4,
            padding: [5, 8]
          }
        },
        axisTick: {
          show: true,
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.2)'
          }
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.3)'
          }
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: ['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.1)']
          }
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.3)'
          }
        }
      },
      series: [{
        type: 'radar',
        data: series
      }],
      backgroundColor: 'transparent'
    };

    // 设置图表选项
    compareChart.setOption(option);

    // 更新表格数据
    updateCompareTable();
    // 生成并显示对比分析
    generateComparisonAnalysis(selectedVehicles);
  }

  // 更新对比表格，支持多车型
  function updateCompareTable() {
    // 清空表格
    compareTableBody.innerHTML = '';

    if (selectedVehicles.length === 0) return;

    // 定义要对比的属性
    const specs = [
      { name: '价格区间', key: '价格', unit: '元' },
      { name: '能源类型', key: '能源类型', unit: '' },
      { name: '级别', key: '级别', unit: '' },
      { name: 'CLTC纯电续航里程', key: 'CLTC纯电续航里程', unit: '' },
      { name: '最大功率', key: '最大功率', unit: '' },
      { name: '最高车速', key: '最高车速', unit: '' },
      { name: '官方0-100km/h加速', key: '官方0-100km/h加速', unit: '' },
      { name: '整备质量', key: '整备质量', unit: '' }
    ];

    // 填充表格
    specs.forEach(spec => {
      const row = document.createElement('tr');

      const nameCell = document.createElement('td');
      nameCell.textContent = spec.name;
      row.appendChild(nameCell);

      // 添加每辆车的数据
      selectedVehicles.forEach(vehicle => {
        const cell = document.createElement('td');
        cell.textContent = vehicle[spec.key] ? vehicle[spec.key] + spec.unit : '暂无数据';
        row.appendChild(cell);
      });

      // 如果选择的车辆不足4辆，添加空单元格
      for (let i = selectedVehicles.length; i < 4; i++) {
        const emptyCell = document.createElement('td');
        emptyCell.textContent = '-';
        row.appendChild(emptyCell);
      }

      compareTableBody.appendChild(row);
    });
  }

  // New function to apply all filters and search term
  function applyAllFilters() {
    if (!vehiclesData || vehiclesData.length === 0) {
      filteredVehicles = [];
      return;
    }

    const searchTerm = globalSearchInput ? globalSearchInput.value.trim().toLowerCase() : "";
    const selectedBrand = brandFilter.value;
    const selectedPrice = priceFilter.value;
    const selectedType = typeFilter.value;

    filteredVehicles = vehiclesData.filter(vehicle => {
      // Search Term filter
      if (searchTerm) {
        const modelName = vehicle.车型 ? vehicle.车型.toLowerCase() : '';
        const brandName = vehicle.品牌 ? vehicle.品牌.toLowerCase() : (vehicle.车型 ? vehicle.车型.substring(0, 2).toLowerCase() : '');
        if (!modelName.includes(searchTerm) && !brandName.includes(searchTerm)) {
          return false;
        }
      }

      // Brand filter
      if (selectedBrand) {
        const vehicleBrand = vehicle.车型.substring(0, 2);
        if (vehicleBrand !== selectedBrand) {
          return false;
        }
      }

      // Price filter
      if (selectedPrice) {
        const priceText = vehicle.价格;
        if (priceText) {
          let priceNumbers = String(vehicle.价格).split('-').map(p => parseFloat(p.replace(/[^\d.-]/g, '')));
          let priceToCompare;

          if (priceNumbers.length > 0 && !isNaN(priceNumbers[0])) {
            priceToCompare = priceNumbers[0];
          } else {
            return false;
          }

          const [minPriceStr, maxPriceStr] = selectedPrice.split('-');
          const minFilterPrice = parseFloat(minPriceStr);
          const maxFilterPrice = maxPriceStr && maxPriceStr !== "999" ? parseFloat(maxPriceStr) : Infinity; // 999 represents 'and above'

          if (priceToCompare < minFilterPrice || priceToCompare > maxFilterPrice) {
            if (!(maxPriceStr === "999" && priceToCompare >= minFilterPrice)) { // handles "50万以上" (50-999)
              return false;
            }
          }
        } else {
          return false;
        }
      }

      // Energy Type filter
      if (selectedType && vehicle.能源类型 !== selectedType) {
        return false;
      }
      return true;
    });
  }

  // New function to refresh displayed cards based on active tab
  function refreshDisplayedCards() {
    if (!vehicleCards) return;

    const popularModelsLink = document.getElementById('popularModels');
    const contentSection = document.querySelector('.content-section');

    if (!contentSection || contentSection.style.display === 'none') {
      // If card section is hidden, do not attempt to render
      // but ensure it's clear if it was previously populated by another view
      // vehicleCards.innerHTML = ''; // Optional: clear if switching away fully
      return;
    }

    if (popularModelsLink && popularModelsLink.classList.contains('is-active')) {
      renderVehicleCards(filteredVehicles.slice(0, 12));
    } else { // Assumes 'allModels' tab or other contexts
      renderVehicleCards(filteredVehicles);
    }
  }

  // 添加导航标签切换功能
  document.getElementById('popularModels').addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelectorAll('.main-header-link').forEach(el => el.classList.remove('is-active'));
    this.classList.add('is-active');

    vehicleDetailSection.style.display = 'none';
    compareSection.style.display = 'none';
    document.querySelector('.content-section').style.display = 'block';

    applyAllFilters(); // Apply current filters
    refreshDisplayedCards(); // Render based on "popular"
  });

  document.getElementById('allModels').addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelectorAll('.main-header-link').forEach(el => el.classList.remove('is-active'));
    this.classList.add('is-active');

    vehicleDetailSection.style.display = 'none';
    compareSection.style.display = 'none';
    document.querySelector('.content-section').style.display = 'block';

    applyAllFilters(); // Apply current filters
    refreshDisplayedCards(); // Render based on "all"
  });

  document.getElementById('compareModels').addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelectorAll('.main-header-link').forEach(el => el.classList.remove('is-active'));
    this.classList.add('is-active');

    vehicleDetailSection.style.display = 'none';
    document.querySelector('.content-section').style.display = 'none';
    compareSection.style.display = 'block';

    // Clear cards when switching to compare view
    if (vehicleCards) vehicleCards.innerHTML = '';

    updateCompareChart();
    updateParallelCoordinatesChart();
  });

  // 修复车型删除功能
  document.addEventListener('click', function (e) {
    if (e.target.classList.contains('clear-vehicle')) {
      const index = parseInt(e.target.dataset.index);
      if (!isNaN(index) && index >= 0 && index < selectedVehicles.length) {
        // 从数组中删除对应车型
        selectedVehicles.splice(index, 1);

        // 重新渲染选择区域
        updateSelectedVehiclesUI();

        // 更新对比图表和表格
        if (compareSection.style.display === 'block') {
          updateCompareChart();
          updateParallelCoordinatesChart();
        }
      }
    }
  });

  // 新增：生成对比分析的函数
  function generateComparisonAnalysis(vehicles) {
    if (!analysisOutput) return;

    if (vehicles.length < 2) {
      analysisOutput.innerHTML = '<p>请至少选择两款车型进行对比分析。</p>';
      return;
    }

    let html = '<h4>车型对比洞察：</h4>';
    const insights = [];

    const getName = (v) => v && v.车型 ? v.车型 : '未知车型';
    const getVal = (v, key, defaultValue = null) => {
      if (v && v[key] !== undefined && v[key] !== null && v[key] !== '') {
        // For price, it might be "10-15" or just "10". We want the lower end for comparison if it's a range.
        if (key === '价格' && typeof v[key] === 'string' && v[key].includes('-')) {
          return parseFloat(v[key].split('-')[0]);
        }
        return v[key];
      }
      return defaultValue;
    };
    const parseFloatOrNull = (val) => {
      const num = parseFloat(val);
      return isNaN(num) ? null : num;
    };

    // 1. Price Comparison (lower is better)
    const prices = vehicles.map(v => ({ name: getName(v), value: parseFloatOrNull(getVal(v, '价格')) })).filter(item => item.value !== null);
    if (prices.length >= 2) {
      prices.sort((a, b) => a.value - b.value);
      const cheapest = prices[0];
      const priciest = prices[prices.length - 1];
      if (cheapest.value !== priciest.value) {
        insights.push(`<strong>价格：</strong><span class="highlight-positive">${cheapest.name}</span> (${cheapest.value}万) 最具价格优势，而 <span class="highlight-negative">${priciest.name}</span> (${priciest.value}万) 价格最高。`);
      } else {
        insights.push(`<strong>价格：</strong>参与对比的车型 (${cheapest.value}万) 价格相近。`);
      }
    } else if (prices.length === 1) {
      insights.push(`<strong>价格：</strong>只有 <span class="highlight-neutral">${prices[0].name}</span> (${prices[0].value}万) 提供了有效价格信息。`);
    } else {
      insights.push(`<strong>价格：</strong>所选车型价格数据不足，无法进行详细对比。`);
    }

    // 2. Range Comparison (CLTC纯电续航里程, higher is better)
    const ranges = vehicles.map(v => ({ name: getName(v), value: parseFloatOrNull(getVal(v, 'CLTC纯电续航里程')) })).filter(item => item.value !== null);
    if (ranges.length >= 2) {
      ranges.sort((a, b) => b.value - a.value); // Higher is better
      const longestRange = ranges[0];
      const shortestRange = ranges[ranges.length - 1];
      if (longestRange.value !== shortestRange.value) {
        insights.push(`<strong>纯电续航 (CLTC)：</strong><span class="highlight-positive">${longestRange.name}</span> (${longestRange.value}km) 续航最长，而 <span class="highlight-negative">${shortestRange.name}</span> (${shortestRange.value}km) 续航相对较短。`);
      } else {
        insights.push(`<strong>纯电续航 (CLTC)：</strong>参与对比的车型在续航里程上 (${longestRange.value}km) 表现相近。`);
      }
    } else if (ranges.length === 1) {
      insights.push(`<strong>纯电续航 (CLTC)：</strong>只有 <span class="highlight-neutral">${ranges[0].name}</span> (${ranges[0].value}km) 提供了有效续航信息。`);
    } else {
      insights.push(`<strong>纯电续航 (CLTC)：</strong>所选车型续航数据不足，无法进行详细对比。`);
    }

    // 3. Max Power Comparison (最大功率, higher is better)
    const powers = vehicles.map(v => ({ name: getName(v), value: parseFloatOrNull(getVal(v, '最大功率')) })).filter(item => item.value !== null);
    if (powers.length >= 2) {
      powers.sort((a, b) => b.value - a.value); // Higher is better
      const mostPowerful = powers[0];
      const leastPowerful = powers[powers.length - 1];
      if (mostPowerful.value !== leastPowerful.value) {
        insights.push(`<strong>最大功率：</strong><span class="highlight-positive">${mostPowerful.name}</span> (${mostPowerful.value}kW) 动力最强，而 <span class="highlight-negative">${leastPowerful.name}</span> (${leastPowerful.value}kW) 动力相对较弱。`);
      } else {
        insights.push(`<strong>最大功率：</strong>参与对比的车型在动力表现上 (${mostPowerful.value}kW) 相似。`);
      }
    } else if (powers.length === 1) {
      insights.push(`<strong>最大功率：</strong>只有 <span class="highlight-neutral">${powers[0].name}</span> (${powers[0].value}kW) 提供了有效功率信息。`);
    } else {
      insights.push(`<strong>最大功率：</strong>所选车型动力数据不足，无法进行详细对比。`);
    }

    // 4. Acceleration Comparison (官方0-100km/h加速, lower is better)
    const accels = vehicles.map(v => ({ name: getName(v), value: parseFloatOrNull(getVal(v, '官方0_100km_h加速')) })).filter(item => item.value !== null);
    if (accels.length >= 2) {
      accels.sort((a, b) => a.value - b.value); // Lower is better
      const quickest = accels[0];
      const slowest = accels[accels.length - 1];
      if (quickest.value !== slowest.value) {
        insights.push(`<strong>0-100km/h加速：</strong><span class="highlight-positive">${quickest.name}</span> (${quickest.value}秒) 加速最快，而 <span class="highlight-negative">${slowest.name}</span> (${slowest.value}秒) 加速相对较慢。`);
      } else {
        insights.push(`<strong>0-100km/h加速：</strong>参与对比的车型在加速性能上 (${quickest.value}秒) 相近。`);
      }
    } else if (accels.length === 1) {
      insights.push(`<strong>0-100km/h加速：</strong>只有 <span class="highlight-neutral">${accels[0].name}</span> (${accels[0].value}秒) 提供了有效加速信息。`);
    } else {
      insights.push(`<strong>0-100km/h加速：</strong>所选车型加速数据不足，无法进行详细对比。`);
    }

    if (insights.length > 0) {
      html += '<ul>';
      insights.forEach(insight => {
        html += `<li>${insight}</li>`;
      });
      html += '</ul>';

      // Simple overall recommendation based on winning most categories
      const scores = {};
      vehicles.forEach(v => scores[getName(v)] = 0);

      if (prices.length > 0 && prices[0].value !== null) scores[prices[0].name]++;
      if (ranges.length > 0 && ranges[0].value !== null) scores[ranges[0].name]++;
      if (powers.length > 0 && powers[0].value !== null) scores[powers[0].name]++;
      if (accels.length > 0 && accels[0].value !== null) scores[accels[0].name]++;

      const sortedScores = Object.entries(scores).filter(([, score]) => score > 0).sort(([, a], [, b]) => b - a);

      if (sortedScores.length > 0) {
        const bestOverallCandidates = sortedScores.filter(s => s[1] === sortedScores[0][1]).map(s => s[0]);
        if (bestOverallCandidates.length === 1) {
          html += `<p><strong>综合来看：</strong>从以上关键指标的初步对比来看，<span class="highlight-neutral">${bestOverallCandidates[0]}</span> 在多项对比中表现突出。请结合雷达图和详细参数进行全面评估。</p>`;
        } else {
          html += `<p><strong>综合来看：</strong><span class="highlight-neutral">${bestOverallCandidates.join(' 和 ')}</span> 在多项指标中均有亮眼表现。请结合雷达图和详细参数进行全面评估。</p>`;
        }
      } else if (vehicles.length >= 2) { // if no one has a score > 0 but we have vehicles
        html += `<p><strong>综合来看：</strong>各项指标各有千秋或数据不全，建议您根据具体偏好（如预算、续航、动力）并参考雷达图和详细参数表进行权衡。</p>`;
      }
      html += '<p><small>提示：以上分析仅基于部分关键参数，实际购车决策请综合考虑更多因素。</small></p>';

    } else { // Should not happen if vehicles.length >= 2, but as a fallback
      html += '<p>未能从所选车型中提取足够数据以生成对比分析。</p>';
    }
    analysisOutput.innerHTML = html;
  }

  // +++ 新增：初始化平行坐标图 +++
  function initParallelCoordinatesChart() {
    if (!parallelCoordinatesChartInstance) {
      const chartContainer = document.getElementById(parallelChartContainerId);
      if (chartContainer) {
        parallelCoordinatesChartInstance = echarts.init(chartContainer);
      } else {
        // console.error('Parallel coordinates chart container not found:', parallelChartContainerId);
      }
    }
  }

  // +++ 新增：更新平行坐标图 +++
  function updateParallelCoordinatesChart() {
    initParallelCoordinatesChart();
    if (!parallelCoordinatesChartInstance) return;

    if (selectedVehicles.length < 1) {
      parallelCoordinatesChartInstance.clear();
      return;
    }

    const schema = [
      { name: '车型', index: 0, text: '车型名称' }, // For tooltip/legend, not an axis
      { name: 'price', index: 1, text: '价格 (万元)', unit: '万' },
      { name: 'range', index: 2, text: 'CLTC续航 (km)', unit: 'km' },
      { name: 'battery', index: 3, text: '电池容量 (kWh)', unit: 'kWh' },
      { name: 'accel', index: 4, text: '0-100km/h加速 (s)', unit: 's' }
    ];

    const lineStyle = {
      width: 2,
      opacity: 0.8
    };

    const seriesData = selectedVehicles.map(vehicle => {
      let priceVal = null;
      if (vehicle.价格) {
        const priceParts = String(vehicle.价格).split('-');
        priceVal = parseFloat(priceParts[0]);
        if (isNaN(priceVal)) priceVal = null;
      }

      const rangeVal = parseFloat(vehicle.CLTC纯电续航里程) || null;
      const batteryVal = parseFloat(vehicle.电池容量) || null; 
      const accelVal = parseFloat(vehicle['官方0_100km_h加速']) || null;
      
      return {
        name: vehicle.车型,
        value: [priceVal, rangeVal, batteryVal, accelVal]
        // lineStyle can be per data item if needed, but global is fine for now
      };
    });

    const parallelAxis = [
      { dim: 0, name: schema[1].text, type: 'value', nameLocation: 'end', min: 'dataMin', max: 'dataMax', axisLabel: { formatter: '{value} 万' } }, // Price
      { dim: 1, name: schema[2].text, type: 'value', nameLocation: 'end', min: 'dataMin', max: 'dataMax', axisLabel: { formatter: '{value} km' } }, // Range
      { dim: 2, name: schema[3].text, type: 'value', nameLocation: 'end', min: 'dataMin', max: 'dataMax', axisLabel: { formatter: '{value} kWh' } }, // Battery
      { dim: 3, name: schema[4].text, type: 'value', nameLocation: 'end', min: 'dataMin', max: 'dataMax', axisLabel: { formatter: '{value} s' } }  // Accel
    ];
    
    const option = {
      backgroundColor: 'transparent',
      legend: {
        bottom: 10,
        data: selectedVehicles.map(v => v.车型),
        itemGap: 20,
        textStyle: {
          color: 'var(--theme-color)',
          fontSize: 12
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: function (params) {
          let tooltipText = `<strong>${params.name}</strong><br/>`;
          const vehicleData = params.value;
          tooltipText += `${schema[1].text}: ${vehicleData[0] !== null ? vehicleData[0] + ' ' + schema[1].unit : 'N/A'}<br/>`;
          tooltipText += `${schema[2].text}: ${vehicleData[1] !== null ? vehicleData[1] + ' ' + schema[2].unit : 'N/A'}<br/>`;
          tooltipText += `${schema[3].text}: ${vehicleData[2] !== null ? vehicleData[2] + ' ' + schema[3].unit : 'N/A'}<br/>`;
          tooltipText += `${schema[4].text}: ${vehicleData[3] !== null ? vehicleData[3] + ' ' + schema[4].unit : 'N/A'}<br/>`;
          return tooltipText;
        }
      },
      parallelAxis: parallelAxis,
      parallel: {
        left: '8%', // Adjusted for better spacing
        right: '15%',// Adjusted for better spacing
        bottom: 70, // Make space for legend
        top: '12%', // Adjusted for better spacing
        parallelAxisDefault: {
          type: 'value',
          nameLocation: 'end',
          nameGap: 15, // Reduced gap
          nameTextStyle: {
            color: 'var(--theme-color)',
            fontSize: 12
          },
          axisLine: {
            lineStyle: {
              color: 'var(--inactive-color)'
            }
          },
          axisTick: {
            lineStyle: {
              color: 'var(--inactive-color)'
            }
          },
          splitLine: {
            show: false
          },
          axisLabel: {
            color: 'var(--theme-color)',
            fontSize: 10 // Smaller labels for axis values
          }
        }
      },
      series: [
        {
          name: '车型对比',
          type: 'parallel',
          lineStyle: lineStyle,
          inactiveOpacity: 0.1, 
          activeOpacity: 0.9,    
          smooth: false, // Straighter lines are common for parallel coords
          data: seriesData // Pass the array of {name, value} objects
        }
      ]
    };
    if (parallelCoordinatesChartInstance && typeof parallelCoordinatesChartInstance.setOption === 'function'){
      parallelCoordinatesChartInstance.setOption(option, true);
    }
  }
}); 