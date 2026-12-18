import re
from datetime import datetime
from typing import Dict, Optional, List


def extract_meeting_info(user_input):
    """
    从用户输入中提取会议室预约的时间、地点和主题
    
    Args:
        user_input: 用户输入的预约信息
        
    Returns:
        包含时间、地点和主题的字典
    """
    result = {
        'time': None,
        'location': None,
        'topic': None,
        'raw_input': user_input
    }
    
    # 提取时间信息
    result['time'] = extract_time(user_input)
    
    # 提取地点信息
    result['location'] = extract_location(user_input)
    
    # 提取主题信息
    result['topic'] = extract_topic(user_input)
    
    return result


def extract_time(text: str) -> Optional[str]:
    """
    提取时间信息
    支持多种时间格式：
    - 2025-11-01 14:00
    - 明天下午3点
    - 下周一上午10点
    - 11月1日下午2点
    """
    time_patterns = [
        # 标准日期时间格式
        r'(\d{4}[-/年]\d{1,2}[-/月]\d{1,2}[日]?\s*\d{1,2}:\d{2})',
        r'(\d{4}[-/年]\d{1,2}[-/月]\d{1,2}[日]?\s*\d{1,2}点\d{0,2}分?)',
        
        # 月日时间
        r'(\d{1,2}月\d{1,2}日\s*(?:上午|下午|中午|晚上)?\s*\d{1,2}[点:]\d{0,2}分?)',
        
        # 相对时间
        r'(今天|明天|后天|今日|明日)\s*(?:上午|下午|中午|晚上)?\s*\d{1,2}[点:]\d{0,2}分?',
        r'(下周[一二三四五六日])\s*(?:上午|下午|中午|晚上)?\s*\d{1,2}[点:]\d{0,2}分?',
        r'(本周[一二三四五六日])\s*(?:上午|下午|中午|晚上)?\s*\d{1,2}[点:]\d{0,2}分?',
        
        # 时间段
        r'(\d{1,2}[点:]\d{0,2}分?\s*[-到至~]\s*\d{1,2}[点:]\d{0,2}分?)',
    ]
    
    for pattern in time_patterns:
        match = re.search(pattern, text)
        if match:
            return match.group(1).strip()
    
    # 关键词匹配
    time_keywords = ['时间', '什么时候', '几点', '时刻']
    for keyword in time_keywords:
        if keyword in text:
            # 尝试提取关键词后的内容
            idx = text.find(keyword)
            after_keyword = text[idx:idx+50]
            for pattern in time_patterns:
                match = re.search(pattern, after_keyword)
                if match:
                    return match.group(1).strip()
    
    return None


def extract_location(text):
    """
    提取地点信息
    支持：
    - 会议室名称（如：301会议室、A栋3楼会议室）
    - 楼层信息
    - 建筑物信息
    """
    location_patterns = [
        # 会议室格式
        r'([A-Z]栋?\s*\d+楼?\s*\d*号?会议室)',
        r'(\d+[号]?会议室)',
        r'([A-Z]\d+会议室)',
        r'([A-Z]\d+)',  # 新增：支持B201这种格式
        r'(第?[一二三四五六七八九十]+会议室)',
        
        # 楼层+房间号
        r'([A-Z]栋?\s*\d+楼?\s*\d+[室房])',
        r'(\d+楼\s*\d+[室房])',
        
        # 建筑物+房间
        r'((?:办公楼|综合楼|主楼|副楼|东楼|西楼|南楼|北楼)\s*\d+[室房]?)',
        
        # 地点名称
        r'(?:在|到|去)\s*([^，。,\s]{2,10}(?:会议室|室|楼|厅|中心))',
    ]
    
    for pattern in location_patterns:
        match = re.search(pattern, text)
        if match:
            location = match.group(1).strip()
            # 清理多余的词
            location = re.sub(r'^[在到去]\s*', '', location)
            return location
    
    # 关键词匹配
    location_keywords = ['地点', '位置', '在哪', '哪里', '会议室', '地方']
    for keyword in location_keywords:
        if keyword in text:
            idx = text.find(keyword)
            # 在关键词前后查找
            context = text[max(0, idx-20):idx+30]
            for pattern in location_patterns:
                match = re.search(pattern, context)
                if match:
                    location = match.group(1).strip()
                    location = re.sub(r'^[在到去]\s*', '', location)
                    return location
    
    return None


def extract_topic(text: str) -> Optional[str]:
    """
    提取主题信息
    支持：
    - 明确的主题标识
    - 会议类型
    - 引号内容
    """
    topic_patterns = [
        # 引号内容
        r'[""](.*?)["""]',
        r'[\'\'](.*?)[\'\']',
        
        # 主题关键词后的内容
        r'(?:主题|议题|关于|讨论|内容)(?:是|为|：|:)\s*([^，。,\s]{2,30})',
        
        # 会议类型
        r'((?:周会|月会|季度会|年会|项目|培训|评审|汇报|分享|研讨|座谈)[会]?)',
        
        # 动词+主题
        r'(?:召开|举行|进行|开展)\s*([^，。,的]{2,20}(?:会议|讨论|培训|活动))',
    ]
    
    for pattern in topic_patterns:
        match = re.search(pattern, text)
        if match:
            topic = match.group(1).strip()
            if len(topic) >= 2:  # 确保主题有实际内容
                return topic
    
    # 关键词匹配
    topic_keywords = ['主题', '议题', '讨论', '关于', '内容']
    for keyword in topic_keywords:
        if keyword in text:
            idx = text.find(keyword)
            after_keyword = text[idx:idx+50]
            # 提取关键词后的短语
            match = re.search(r'[:：]\s*([^，。,\s]{2,30})', after_keyword)
            if match:
                return match.group(1).strip()
    
    return None


def format_meeting_info(info):
    """
    格式化输出会议信息
    """
    output = "=" * 50 + "\n"
    output += "会议室预约信息\n"
    output += "=" * 50 + "\n"
    
    output += "原始输入: {}\n\n".format(info['raw_input'])
    
    output += "时间: {}\n".format(info['time'] if info['time'] else '未识别')
    output += "地点: {}\n".format(info['location'] if info['location'] else '未识别')
    output += "主题: {}\n".format(info['topic'] if info['topic'] else '未识别')
    
    output += "=" * 50
    
    return output


# 测试用例
def test_extractor():
    """
    测试不同格式的输入
    """
    test_cases = [
        "我要预约明天下午3点在301会议室开项目评审会",
        "2025-11-01 14:00 在A栋3楼会议室召开季度总结会议",
        '下周一上午10点，第一会议室，主题是"技术分享会"',
        "预约11月1日下午2点，地点：综合楼5楼会议室，讨论年度计划",
        "时间：明天15:00-17:00，会议室：B201，内容：项目启动会",
        "在主楼301室开会，时间是后天上午9点，关于新产品发布",
    ]
    
    print("会议室预约信息提取测试\n")
    
    for i, test_input in enumerate(test_cases, 1):
        print("\n测试用例 {}:".format(i))
        result = extract_meeting_info(test_input)
        print(format_meeting_info(result))
        print("")


if __name__ == "__main__":
    print("欢迎使用会议室预约信息提取工具！\n")
    
    # 交互式输入
    print("请输入会议预约信息（输入 'test' 运行测试，输入 'quit' 退出）：")
    
    while True:
        user_input = input("\n> ").strip()
        
        if not user_input:
            continue
        
        if user_input.lower() == 'quit':
            print("再见！")
            break
        
        if user_input.lower() == 'test':
            test_extractor()
            continue
        
        result = extract_meeting_info(user_input)
        print("\n" + format_meeting_info(result))
