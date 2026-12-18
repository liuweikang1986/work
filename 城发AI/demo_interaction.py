from meeting_extractor import extract_meeting_info, format_meeting_info
import re


def extract_leave_info(text):
    info = {'type': None, 'days': None, 'startDate': None, 'reason': None, 'raw_input': text}
    # type
    m = re.search(r'(年假|病假|事假|调休|婚假|产假)', text)
    if m:
        info['type'] = m.group(1)
    # days
    m = re.search(r'(\d+)\s*[天日]', text)
    if m:
        info['days'] = int(m.group(1))
    else:
        if '半天' in text:
            info['days'] = 0.5
    # start date simple
    m = re.search(r'(今天|明天|后天|\d{4}[-/年]\d{1,2}[-/月]\d{1,2})', text)
    if m:
        info['startDate'] = m.group(1)
    # reason
    m = re.search(r'因为|由于', text)
    if m:
        # take remainder as reason
        idx = text.find(m.group(0))
        info['reason'] = text[idx+len(m.group(0)):].strip()
    return info


def demo_meeting_flow():
    input_text = "明天下午3点在301会议室开项目评审会"
    print("输入（会议）:", input_text)
    parsed = extract_meeting_info(input_text)
    print("解析结果:")
    print(format_meeting_info(parsed))

    print("用户发现地点错误，将会议室从 301 改为 302 并确认。")
    # apply edit
    parsed['location'] = '302会议室'
    print("修改后的确认信息:")
    print("会议预约已创建！\n时间: {}\n地点: {}\n主题: {}".format(parsed['time'] or '未识别', parsed['location'] or '未识别', parsed['topic'] or '未识别'))


def demo_leave_flow():
    input_text = "明天请假1天事假，因为家里有事"
    print("\n输入（请假）:", input_text)
    parsed = extract_leave_info(input_text)
    print("解析结果:")
    print(parsed)

    print("用户发现天数错误，将 1 天改为 2 天 并确认。")
    parsed['days'] = 2
    print("修改后的确认信息:")
    print("请假申请已提交！\n类型: {}\n开始: {}\n天数: {}\n原因: {}".format(parsed.get('type') or '未识别', parsed.get('startDate') or '未识别', parsed.get('days') or '未识别', parsed.get('reason') or '未识别'))


if __name__ == '__main__':
    demo_meeting_flow()
    demo_leave_flow()
