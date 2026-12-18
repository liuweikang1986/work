import os

# 指定目录路径
folder_path = r"E:\城发集团\城发AI\业务文件\首创城发-管理制度汇编-20260124-word-Liuwk\新建文件夹0124"

try:
    # 获取顶层文件名（不含扩展名）
    file_names = [
        os.path.splitext(f)[0]
        for f in os.listdir(folder_path)
        if os.path.isfile(os.path.join(folder_path, f))
    ]

    # 按文件名首字母（即整个字符串）升序排序
    file_names.sort()  # 默认就是按首字符开始排序

    print("文件名（不含扩展名，按首字母升序排列）：")
    for name in file_names:
        print(name)

except FileNotFoundError:
    print("❌ 指定的目录不存在，请检查路径是否正确。")
except PermissionError:
    print("🔒 没有权限访问该目录。")
except Exception as e:
    print(f"⚠️ 发生未知错误: {e}")