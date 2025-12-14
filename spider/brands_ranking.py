from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import pandas as pd
import time
# 导入MongoDB相关库
from pymongo import MongoClient

def scroll_to_load_all(driver):
    """滚动页面直到加载所有内容"""
    last_height = driver.execute_script("return document.body.scrollHeight")
    
    while True:
        # 滚动到页面底部
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        time.sleep(10)
        
        # 计算新的滚动高度并与上一个滚动高度进行比较
        new_height = driver.execute_script("return document.body.scrollHeight")
        if new_height == last_height:
            break
        last_height = new_height
        
        # 检查是否已经加载了所有数据
        items = driver.find_elements(By.CSS_SELECTOR, 'div[data-rank-num]')
        print(f"当前已加载 {len(items)} 条数据")
        if len(items) >= 20:  # 只需要加载前20名数据
            break

def get_brand_rankings(driver, month):
    """获取品牌销量排名信息"""
    brand_data = []
    
    try:
        # 先滚动加载所有内容
        scroll_to_load_all(driver)
        
        # 只查找前20个排名项
        for rank in range(1, 21):
            try:
                # 定位每个排名的div
                item = driver.find_element(
                    By.CSS_SELECTOR,
                    f'div[data-rank-num="{rank}"]'
                )
                
                # 获取品牌名称
                brand_name = item.find_element(
                    By.CSS_SELECTOR,
                    'div.tw-text-lg.tw-font-medium'
                ).text.strip()
                
                # 获取销量
                sales = item.find_element(
                    By.CSS_SELECTOR,
                    'div.tw-mb-0\\.5.tw-flex.tw-items-center span.tw-pt-\\[5px\\].tw-text-\\[22px\\].tw-font-\\[500\\].tw-leading-none'
                ).text.strip()
                
                # 添加到列表
                brand_data.append({
                    '月份': month,
                    '排名': rank,
                    '品牌': brand_name,
                    '销量': int(sales)
                })
                
                print(f"{month} 已获取第{rank}名: {brand_name}, 销量: {sales}")
                
            except Exception as e:
                print(f"提取第{rank}名品牌信息时出错: {e}")
                continue
                
    except Exception as e:
        print(f"获取排名信息时出错: {e}")
    
    return brand_data

def main():
    # 初始化浏览器
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service)
    
    # MongoDB变量初始化
    mongo_enabled = False
    client = None
    
    # 定义要爬取的月份和对应的URL
    months = {
        '2025-01': 'https://www.autohome.com.cn/rank/1-3-x/2025-01.html',
        '2024-12': 'https://www.autohome.com.cn/rank/1-3-x/2024-12.html',
        '2024-11': 'https://www.autohome.com.cn/rank/1-3-x/2024-11.html',
        '2024-10': 'https://www.autohome.com.cn/rank/1-3-x/2024-10.html',
        '2024-09': 'https://www.autohome.com.cn/rank/1-3-x/2024-09.html',
        '2024-08': 'https://www.autohome.com.cn/rank/1-3-x/2024-08.html'
    }
    
    # 尝试连接MongoDB（可选）
    try:
        # 如果你有MongoDB的认证信息，请替换下面的连接字符串
        # 例如: "mongodb://用户名:密码@localhost:27017/"
        client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=5000)
        # 测试连接是否有效
        client.admin.command('ping')
        db = client['auto_data']
        mongo_enabled = True
        print("已成功连接到MongoDB，将同时保存数据到MongoDB")
    except Exception as db_error:
        print(f"MongoDB连接失败: {db_error}")
        print("将只保存数据到CSV文件")
    
    all_data = []
    
    try:
        # 爬取数据部分
        for month, url in months.items():
            print(f"\n开始获取 {month} 的数据")
            driver.get(url)
            time.sleep(3)  # 等待页面加载
            
            month_data = get_brand_rankings(driver, month)
            all_data.extend(month_data)
            
        # 处理和存储数据
        if all_data:
            # 创建包含所有月度数据的DataFrame
            df = pd.DataFrame(all_data)
            
            # 保存月度详细数据到CSV
            df.to_csv('brands_ranking20.csv', index=False, encoding='utf-8-sig')
            print("\n已保存月度详细数据到 brands_ranking20.csv")
            
            # 如果MongoDB连接有效，尝试保存到MongoDB
            if mongo_enabled:
                try:
                    # 直接创建集合并插入数据，不检查是否存在
                    # 避免使用需要高权限的listCollections命令
                    db.brand_monthly_rankings.drop()
                    db.brand_monthly_rankings.insert_many(df.to_dict('records'))
                    print("已将月度详细数据存储到MongoDB")
                except Exception as mongo_error:
                    print(f"存储月度数据到MongoDB失败: {mongo_error}")
                    mongo_enabled = False  # 禁用后续MongoDB操作
            
            # 数据分析和汇总
            brand_totals = df.groupby('品牌')['销量'].sum().reset_index()
            brand_avg_rank = df.groupby('品牌')['排名'].mean().reset_index()
            brand_avg_rank['平均排名'] = brand_avg_rank['排名'].round(1)
            final_data = pd.merge(brand_totals, brand_avg_rank[['品牌', '平均排名']], on='品牌')
            final_data = final_data.sort_values('销量', ascending=False)
            final_data['最终排名'] = range(1, len(final_data) + 1)
            final_data = final_data[['最终排名', '品牌', '销量', '平均排名']]
            
            # 计算总销量并添加合计行
            total_sales = final_data['销量'].sum()
            total_row = pd.DataFrame([{
                '最终排名': '合计',
                '品牌': '总销量',
                '销量': total_sales,
                '平均排名': '-'
            }])
            final_data = pd.concat([final_data, total_row], ignore_index=True)
            
            # 保存汇总数据到CSV
            final_data.to_csv('brands_ranking.csv', index=False, encoding='utf-8-sig')
            print(f"已保存汇总数据到 brands_ranking.csv")
            
            # 如果MongoDB连接有效，尝试保存汇总数据
            if mongo_enabled:
                try:
                    db.brand_summary_rankings.drop()
                    db.brand_summary_rankings.insert_many(final_data.to_dict('records'))
                    print("已将汇总数据存储到MongoDB")
                except Exception as mongo_error:
                    print(f"存储汇总数据到MongoDB失败: {mongo_error}")
            
            print(f"半年总销量: {total_sales}")
            
        else:
            print("未获取到任何品牌销量信息")
            
    except Exception as e:
        print(f"爬取或处理数据时出错: {e}")
        
    finally:
        driver.quit()
        if client:
            try:
                client.close()
                print("已关闭MongoDB连接")
            except:
                pass

if __name__ == "__main__":
    main()
