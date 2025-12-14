from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import pandas as pd
import time

# 设置Selenium驱动
service = Service(ChromeDriverManager().install())
driver = webdriver.Chrome(service=service)

# 网站URL
url = "https://www.autohome.com.cn/price/ev#pvareaid=3311257"

# 访问网页
driver.get(url)

# 等待页面初始加载
time.sleep(10)

# 存储车型信息的列表
car_data = []
previous_count = 0
scroll_attempts = 0
max_scroll_attempts = 20 # 最大滚动尝试次数

# 滚动页面直到没有新内容
while scroll_attempts < max_scroll_attempts:
    # 执行JavaScript滚动到页面底部
    driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
    time.sleep(3)  # 等待新内容加载
    
    # 查找所有车型信息的<li>标签
    li_tags = driver.find_elements(By.CSS_SELECTOR, 'li.tw-group')
    current_count = len(li_tags)
    
    print(f"当前找到 {current_count} 个车型")
    
    # 如果没有新的内容加载，增加计数器
    if current_count == previous_count:
        scroll_attempts += 1
    else:
        scroll_attempts = 0  # 如果有新内容，重置计数器
    
    previous_count = current_count

    # 遍历所有车型并提取信息
    for li in li_tags[len(car_data):]:  # 只处理新增的元素
        try:
            # 车型名称
            car_name = li.find_element(By.TAG_NAME, 'a').text
            
            # 获取车型图片链接
            img_tag = li.find_element(By.TAG_NAME, 'img')
            car_image_url = img_tag.get_attribute('src')
            
            # 价格
            price_tag = li.find_element(By.CSS_SELECTOR, 'p.tw-text-base')
            price = price_tag.text
            
            # 口碑评分
            try:
                koubei_tag = li.find_element(By.CSS_SELECTOR, 'p.tw-pb-\\[10px\\].tw-text-sm span.tw-pl-1')
                koubei = koubei_tag.text.strip()
                if not koubei:
                    koubei = "暂无评分"
            except:
                koubei = "暂无评分"
            
            # 尝试获取data-series-id
            try:
                inquiry_button = li.find_element(By.CSS_SELECTOR, 'button[data-role="inquiry-pc-newcar"]')
                series_id = inquiry_button.get_attribute('data-series-id')
            except:
                series_id = "NULL"  
            
            # 将数据添加到列表，增加series_id
            car_data.append([car_name, car_image_url, price, koubei, series_id])
        except Exception as e:
            print(f"提取数据时出错: {e}")
            continue

print(f"总共获取到 {len(car_data)} 个车型信息")

# 关闭浏览器
driver.quit()

df = pd.DataFrame(car_data, columns=["车型", "图片链接", "价格", "口碑", "data-series-id"])
df.to_csv('cars_info_2.csv', index=False, encoding='utf-8-sig')

print("爬取数据并保存为CSV文件成功！")