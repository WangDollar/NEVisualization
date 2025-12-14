import pandas as pd
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import time

def get_car_specs(driver, series_id):
    """获取指定series_id的车型配置信息"""
    try:
        # 访问配置页面
        url = f"https://www.autohome.com.cn/config/series/{series_id}.html#pvareaid=6861421"
        driver.get(url)
        time.sleep(3)  # 等待页面加载
        
        # 创建配置字典
        specs = {
            "详细配置名称": "获取失败",
            "厂商指导价": "暂无价格",
            "级别": "暂无级别信息",
            "能源类型": "暂无能源类型信息",
            "上市时间": "暂无信息",
            "CLTC纯电续航里程": "暂无信息",
            "电池快充时间": "暂无信息",
            "最大功率": "暂无信息",
            "长宽高": "暂无信息",
            "官方0-100km/h加速": "暂无信息",
            "最高车速": "暂无信息",
            "电能当量燃料消耗量": "暂无信息",
            "整备质量": "暂无信息",
            "最大满载质量": "暂无信息"
        }

        # 获取基本信息
        try:
            specs["详细配置名称"] = driver.find_element(
                By.CSS_SELECTOR, 
                'div.style_table_head_spec__9XixG.style_col__xFg86 a.tw-mx-4.tw-mb-2.tw-min-h-\\[42px\\].tw-transition-colors.style_col_spec_name__xEEU6'
            ).text
        except: pass

        try:
            specs["厂商指导价"] = driver.find_element(
                By.CSS_SELECTOR,
                'div.style_col__xFg86.style_col_price__or9PG div.tw-flex.tw-items-center.tw-whitespace-nowrap.tw-font-bold'
            ).text
        except: pass

        # 字段映射关系
        field_keywords = {
            "级别": ["级别"],
            "能源类型": ["能源类型"],
            "上市时间": ["上市时间"],
            "CLTC纯电续航里程": ["续航里程", "CLTC"],
            "电池快充时间": ["快充时间"],
            "最大功率": ["最大功率"],
            "长宽高": ["长宽高", "长*宽*高"],
            "官方0-100km/h加速": ["0-100", "加速"],
            "最高车速": ["最高车速"],
            "电能当量燃料消耗量": ["燃料消耗量", "电能消耗"],
            "整备质量": ["整备质量"],
            "最大满载质量": ["最大满载"]
        }

        # 遍历所有可能的itemtitle
        for i in range(1, 60):
            try:
                # 获取当前itemtitle下的所有div
                divs = driver.find_elements(
                    By.CSS_SELECTOR,
                    f'div[data-select-title="itemtitle_{i}"] div.style_col__xFg86'
                )
                
                if len(divs) >= 2:
                    # 获取字段描述（第一个div的文本）
                    field_desc = divs[0].text.strip()
                    # 获取字段值（第二个div的文本）
                    field_value = divs[1].text.strip()
                    
                    # 根据描述匹配对应的字段
                    for field, keywords in field_keywords.items():
                        if any(keyword in field_desc for keyword in keywords):
                            specs[field] = field_value
                            break
                    
            except Exception as e:
                print(f"处理itemtitle_{i}时出错: {e}")
                continue

        return specs
        
    except Exception as e:
        print(f"获取车型配置信息出错 (series_id: {series_id}): {e}")
        return specs

def main():
    # 读取原有的CSV文件
    df = pd.read_csv('cars_info.csv', encoding='utf-8-sig')
    
    # 初始化浏览器
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service)
    
    # 添加新列
    new_columns = [
        "详细配置名称", "厂商指导价", "级别", "能源类型", "上市时间",
        "CLTC纯电续航里程", "电池快充时间", "最大功率", "长宽高",
        "官方0-100km/h加速", "最高车速", "电能当量燃料消耗量",
        "整备质量", "最大满载质量"
    ]
    for col in new_columns:
        df[col] = None
    
    # 遍历每个车型的series_id
    for index, row in df.iterrows():
        series_id = row['data-series-id']
        if series_id != "NULL":
            print(f"正在处理第 {index+1} 个车型，series_id: {series_id}")
            specs = get_car_specs(driver, series_id)
            
            # 更新数据
            for col in new_columns:
                df.at[index, col] = specs[col]
                
            time.sleep(1)  # 避免请求过于频繁
    
    # 关闭浏览器
    driver.quit()
    
    # 保存更新后的数据
    df.to_csv('cars_info_with_specs.csv', index=False, encoding='utf-8-sig')
    print("数据更新完成，已保存到 info_with_specs.csv")

if __name__ == "__main__":
    main() 