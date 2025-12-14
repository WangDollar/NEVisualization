import requests
from bs4 import BeautifulSoup
import pandas as pd
import jieba
from spider.wordcloud import WordCloud
import matplotlib.pyplot as plt
from collections import Counter
import re

def get_policy_content(url):
    """获取政策文本内容"""
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(url, headers=headers)
        response.encoding = 'utf-8'
        
        # 使用BeautifulSoup解析HTML
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # 查找内容div
        content_div = soup.find('div', {'id': 'UCAP-CONTENT'})
        if not content_div:
            return ""
        
        # 获取所有段落文本
        paragraphs = content_div.find_all('p')
        text = ' '.join([p.get_text().strip() for p in paragraphs])
        
        # 清理文本
        text = re.sub(r'\s+', ' ', text)  # 合并多个空格
        text = re.sub(r'[^\w\s]', '', text)  # 移除标点符号
        
        return text
        
    except Exception as e:
        print(f"获取内容失败: {url}, 错误: {e}")
        return ""

def process_text(text):
    """处理文本，进行分词和停用词过滤"""
    # 加载停用词
    stop_words = set(['的', '了', '和', '是', '在', '等', '与', '将', '要',
                     '对', '为', '以', '及', '上', '中', '下', '到', '从'])
    
    # 使用jieba分词
    words = jieba.cut(text)
    
    # 过滤停用词和单个字符
    words = [word for word in words if word not in stop_words and len(word) > 1]
    
    return words

def generate_wordcloud(text, output_file):
    """生成词云图片"""
    wordcloud = WordCloud(
        font_path='simsun.ttc', 
        width=1200,
        height=800,
        background_color='white'
    ).generate(text)
    
    # 将词云图像保存为透明背景的PNG图像
    plt.figure(figsize=(15, 10))
    plt.imshow(wordcloud, interpolation='bilinear')
    plt.axis('off')
    
    # 保存时设置透明背景
    wordcloud_image = wordcloud.to_image()
    wordcloud_image.save(output_file, format='PNG', transparency=True)  # 保存为透明背景
    
    plt.close()
def main():
    # 读取CSV文件
    df = pd.read_csv('gov_policies.csv')
    
    # 存储所有政策文本
    all_texts = []
    
    # 遍历每个链接获取内容
    for index, row in df.iterrows():
        print(f"正在处理第 {index+1}/{len(df)} 条政策")
        text = get_policy_content(row['链接'])
        if text:
            all_texts.append(text)
    
    # 合并所有文本
    combined_text = ' '.join(all_texts)
    
    # 分词处理
    words = process_text(combined_text)
    
    # 统计词频
    word_freq = Counter(words)
    
    # 生成词云
    generate_wordcloud(' '.join(words), 'wordcloud.png')
    
    # 保存词频统计结果
    word_freq_df = pd.DataFrame(word_freq.most_common(), columns=['词语', '频次'])
    word_freq_df.to_csv('word_frequency.csv', index=False, encoding='utf-8-sig')
    
    print("处理完成！")
    print(f"已生成词云图片: wordcloud.png")
    print(f"已保存词频统计: word_frequency.csv")

if __name__ == "__main__":
    main()
