from flask import Flask, jsonify, request, render_template
from flask_cors import CORS
import pymysql.cursors
from db import get_db, close_db
from openai import OpenAI
import math
import random

app = Flask(__name__, 
    static_folder='../static',
    template_folder='../templates')
CORS(app)  # 启用跨域请求支持

# 注册数据库关闭函数
app.teardown_appcontext(close_db)

# 配置 Kimi API 客户端
client = OpenAI(
    api_key="sk-j3aFeA0iurYI0657EMXjWVcjS1uQHKvyVcOWbuEfnDP0zYYV",  
    base_url="https://api.moonshot.cn/v1",
)

# 首页路由
@app.route('/')
def index():
    return render_template('index.html')

# 销量分析页面
@app.route('/sales')
def sales():
    return render_template('sales.html')

# 车型详情页面
@app.route('/vehicles')
def vehicles():
    return render_template('vehicles.html')

# 政策研究页面
@app.route('/policies')
def policies():
    return render_template('policies.html')

# 充电设施页面
@app.route('/charging')
def charging():
    return render_template('charging.html')

# 价值评估页面
@app.route('/value')
def value():
    return render_template('value.html')

# 环境影响评估页面
@app.route('/environment')
def environment():
    return render_template('environment.html')

# 消费者购买决策分析页面
@app.route('/buy')
def buy():
    return render_template('buy.html')

# 获取品牌排名数据
@app.route('/api/brands_ranking', methods=['GET'])
def get_brands_ranking():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM brands_ranking")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# 获取品牌排名20数据
@app.route('/api/brands_ranking20', methods=['GET'])
def get_brands_ranking20():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM brands_ranking20")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# 获取汽车信息
@app.route('/api/cars_info', methods=['GET'])
def get_cars_info():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM cars_info")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# 获取汽车排名数据
@app.route('/api/cars_ranking', methods=['GET'])
def get_cars_ranking():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM cars_ranking")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# 获取电动车充电站数据
@app.route('/api/ev_chargestations', methods=['GET'])
def get_ev_stations():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM EV_ChargeStations")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# 获取2025年省份电动车充电站数据
@app.route('/api/ev_chargestations_province2025', methods=['GET'])
def get_ev_stations_province():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM EV_ChargeStations_Province2025")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# 获取政府政策数据
@app.route('/api/gov_policies', methods=['GET'])
def get_gov_policies():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM gov_policies")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# 获取带规格的信息数据
@app.route('/api/info_with_specs', methods=['GET'])
def get_info_with_specs():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM info_with_specs")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# 获取价值比率数据
@app.route('/api/value_ratio', methods=['GET'])
def get_value_ratio():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM value_ratio")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# 获取词频数据
@app.route('/api/word_frequency', methods=['GET'])
def get_word_frequency():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("SELECT * FROM word_frequency")
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

# AI聊天接口
@app.route('/api/ai_chat', methods=['POST'])
def ai_chat():
    try:
        data = request.json
        message = data.get('message', '')
        history = data.get('history', [])
        
        print("收到AI聊天请求:", message)
        
        # 构建消息历史
        messages = [
            {"role": "system", "content": "你是一个专业的新能源汽车顾问，擅长回答有关电动汽车、充电设施、政策补贴等问题。你会提供详细、准确的信息，并使用中文回答。"}
        ]
        
        # 添加聊天历史，确保数据格式正确
        for chat in history:
            if 'sender' in chat and 'text' in chat:
                role = "assistant" if chat['sender'] == 'ai' else "user"
                messages.append({"role": role, "content": chat['text']})
        
        # 添加最新消息
        if message and (not history or history[-1].get('text') != message):
            messages.append({"role": "user", "content": message})
        
        print("发送到Kimi的消息:", messages)
        
        # 调用 Kimi API
        completion = client.chat.completions.create(
            model="moonshot-v1-8k",
            messages=messages,
            temperature=0.5,
        )
        
        # 获取回复
        ai_response = completion.choices[0].message.content
        print("Kimi回复:", ai_response[:100] + "..." if len(ai_response) > 100 else ai_response)
        
        return jsonify({"response": ai_response})
        
    except Exception as e:
        import traceback
        print("处理AI聊天请求时出错:", str(e))
        print(traceback.format_exc())
        # 返回格式化的错误消息
        return jsonify({"response": f"抱歉，我暂时无法回答您的问题。错误信息: {str(e)}"}), 200

# 获取按价格区间统计的车型销量数据
@app.route('/api/sales_by_price_range', methods=['GET'])
def get_sales_by_price_range():
    db = get_db()
    if not db:
        return jsonify({"error": "数据库连接失败"}), 500
    
    cursor = db.cursor(pymysql.cursors.DictCursor)
    try:
        cursor.execute("""
            SELECT 价格区间 as price_range, SUM(销量) as total_sales, COUNT(*) as model_count 
            FROM cars_ranking 
            GROUP BY 价格区间
            ORDER BY CASE 
                WHEN 价格区间 = '10万以下' THEN 1
                WHEN 价格区间 = '10-15万' THEN 2
                WHEN 价格区间 = '15-20万' THEN 3
                WHEN 价格区间 = '20-25万' THEN 4
                WHEN 价格区间 = '25-35万' THEN 5
                WHEN 价格区间 = '35万以上' THEN 6
                ELSE 7
            END
        """)
        data = cursor.fetchall()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=3000, debug=True) 