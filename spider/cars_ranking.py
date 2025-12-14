from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import pandas as pd
import time

def scroll_to_load_all(driver):
    """滚动页面直到加载所有内容"""
    last_height = driver.execute_script("return document.body.scrollHeight")
    
    while True:
        # 滚动到页面底部
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        
        # 等待新内容加载
        time.sleep(2)
        
        # 计算新的滚动高度并与上一个滚动高度进行比较
        new_height = driver.execute_script("return document.body.scrollHeight")
        if new_height == last_height:
            # 如果页面高度没有变化，说明已经到底部了
            break
        last_height = new_height
        
        # 检查是否已经加载了100条数据
        items = driver.find_elements(By.CSS_SELECTOR, 'div[data-rank-num]')
        print(f"当前已加载 {len(items)} 条数据")
        if len(items) >= 100:
            break

def get_car_rankings(driver):
    """获取车辆排名信息"""
    car_data = []
    
    try:
        # 先滚动加载所有内容
        scroll_to_load_all(driver)
        
        # 查找所有排名项（从1到100）
        for rank in range(1, 101):
            try:
                # 定位每个排名的div
                item = driver.find_element(
                    By.CSS_SELECTOR,
                    f'div[data-rank-num="{rank}"]'
                )
                
                # 获取车系名称
                car_name = item.find_element(
                    By.CSS_SELECTOR,
                    'div.tw-text-nowrap.tw-text-lg.tw-font-medium'
                ).text.strip()
                
                # 获取评分
                score = item.find_element(
                    By.CSS_SELECTOR,
                    'span.tw-text-\\[\\#FF6600\\] strong'
                ).text.strip()
                
                # 获取价格区间
                price_range = item.find_element(
                    By.CSS_SELECTOR,
                    'div.tw-font-medium.tw-text-\\[\\#717887\\]'
                ).text.strip()
                
                # 获取销量
                sales_element = item.find_element(
                    By.CSS_SELECTOR,
                    'div.tw-mb-0\\.5.tw-flex.tw-items-center span.tw-pt-\\[5px\\].tw-text-\\[22px\\].tw-font-\\[500\\].tw-leading-none'
                )
                sales = sales_element.text.strip()
                
                # 添加到列表
                car_data.append({
                    '排名': rank,
                    '车系名称': car_name,
                    '评分': score,
                    '价格区间': price_range,
                    '销量': sales
                })
                
                print(f"已获取第{rank}名: {car_name}")
                
            except Exception as e:
                print(f"提取第{rank}名车型信息时出错: {e}")
                continue
                
    except Exception as e:
        print(f"获取排名信息时出错: {e}")
    
    return car_data

def main():
    # 初始化浏览器
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service)
    
    try:
        # 访问排行榜页面
        url = "https://www.autohome.com.cn/rank/1-1-0-0_9000-x-x-x/2024-08_2025-01.html"
        driver.get(url)
        time.sleep(3)  # 等待页面加载
        
        # 获取车辆排名信息
        car_data = get_car_rankings(driver)
        
        # 转换为DataFrame并保存
        if car_data:
            df = pd.DataFrame(car_data)
            df.to_csv('cars_ranking.csv', index=False, encoding='utf-8-sig')
            print(f"成功保存 {len(df)} 条排名信息到 car_rankings.csv")
        else:
            print("未获取到任何排名信息")
            
    except Exception as e:
        print(f"程序执行出错: {e}")
        
    finally:
        driver.quit()

if __name__ == "__main__":
    main()

