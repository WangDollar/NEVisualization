from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import pandas as pd
import time

def get_page_content(driver):
    """获取当前页面的内容"""
    articles = []
    try:
        # 查找otherfile下的文章列表项
        items = driver.find_elements(
            By.CSS_SELECTOR, 
            'ul.middle_result_con.show[index="otherfile"] li'
        )
        
        for item in items:
            try:
                # 获取链接和标题
                link = item.find_element(By.TAG_NAME, 'a')
                title = link.text.strip()
                
                # 获取日期
                date = item.find_element(By.CSS_SELECTOR, 'span.date').text.strip()
                
                # 添加到列表
                articles.append({
                    '标题': title,
                    '发布时间': date,
                    '链接': link.get_attribute('href')
                })
            except Exception as e:
                print(f"提取文章信息时出错: {e}")
                continue
                
    except Exception as e:
        print(f"获取页面内容时出错: {e}")
    
    return articles

def get_all_pages(base_url):
    """获取所有页面的内容"""
    all_articles = []
    
    # 初始化浏览器
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service)
    
    try:
        # 访问第一页
        driver.get(base_url)
        time.sleep(3)  # 等待页面加载
        
        while True:
            # 获取当前页面内容
            articles = get_page_content(driver)
            if articles:
                all_articles.extend(articles)
                print(f"已获取 {len(all_articles)} 条政策信息")
            
            try:
                # 查找所有页码按钮
                page_buttons = driver.find_elements(
                    By.CSS_SELECTOR, 
                    'p.dys_fenye a'
                )
                
                # 找到当前页和下一页按钮
                current_page = None
                next_page = None
                
                for button in page_buttons:
                    if 'on' in button.get_attribute('class'):
                        current_page = int(button.text)
                    elif button.text == '下一页>':
                        next_page = button
                
                print(f"当前在第 {current_page} 页")
                
                # 如果找到下一页按钮且不是最后一页，点击下一页
                if next_page and not next_page.get_attribute('class') == 'lastPage':
                    next_page.click()
                    time.sleep(3)  # 等待页面加载
                else:
                    print("已到达最后一页")
                    break
                
            except Exception as e:
                print(f"翻页出错: {e}")
                break
                
    except Exception as e:
        print(f"爬取过程中出错: {e}")
    
    finally:
        driver.quit()
    
    return all_articles

def main():
    # 基础URL
    base_url = "https://www.gov.cn/search/zhengce/?t=zhengce&q=%E6%96%B0%E8%83%BD%E6%BA%90%E6%B1%BD%E8%BD%A6&timetype=timeqb&mintime=&maxtime=&sort=score&sortType=1&searchfield=title&pcodeJiguan=&childtype=&subchildtype=&tsbq=&pubtimeyear=&puborg=&pcodeYear=&pcodeNum=&filetype=&n=5&inpro=&sug_t=zhengce"
    
    # 获取所有页面的文章
    articles = get_all_pages(base_url)
    
    # 转换为DataFrame并保存
    if articles:
        df = pd.DataFrame(articles)
        df.to_csv('gov_policies.csv', index=False, encoding='utf-8-sig')
        print(f"成功保存 {len(articles)} 条政策信息到 gov_policies.csv")
    else:
        print("未获取到任何政策信息")

if __name__ == "__main__":
    main() 