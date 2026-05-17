import math

def linear_regression(x_data, y_data):
    n = len(x_data)
    sum_x = sum(x_data)
    sum_y = sum(y_data)
    sum_xy = sum(x * y for x, y in zip(x_data, y_data))
    sum_x2 = sum(x ** 2 for x in x_data)
    sum_y2 = sum(y ** 2 for y in y_data)
    
    slope = (n * sum_xy - sum_x * sum_y) / (n * sum_x2 - sum_x ** 2)
    intercept = (sum_y - slope * sum_x) / n
    
    r = (n * sum_xy - sum_x * sum_y) / math.sqrt((n * sum_x2 - sum_x ** 2) * (n * sum_y2 - sum_y ** 2))
    r_squared = r ** 2
    
    y_pred = [slope * x + intercept for x in x_data]
    ss_res = sum((y - y_pred[i]) ** 2 for i, y in enumerate(y_data))
    ss_tot = sum((y - sum_y / n) ** 2 for y in y_data)
    std_err = math.sqrt(ss_res / (n - 2)) if n > 2 else 0
    
    return {
        'slope': slope,
        'intercept': intercept,
        'r': r,
        'r_squared': r_squared,
        'p_value': 0,
        'std_err': std_err
    }

def predict(model, x):
    return model['slope'] * x + model['intercept']

def format_value(val, precision=2):
    return round(val, precision)

raw_data = {
    'iPhone 17系列': {
        9: 947.1, 10: 1076.7, 11: 1175.1, 12: 1255.3, 13: 1329.53, 14: 1411.57,
        15: 1486.41, 16: 1557.27, 17: 1641.97, 18: 1726.77, 19: 1810.32, 20: 1891.13,
        21: 1991.65, 22: 2093.27, 23: 2226.81, 24: 2292.52, 25: 2383.97, 26: 2463.11,
        27: 2533.15, 28: 2598.22, 29: 2660.36, 30: 2721.57, 31: 2772.33
    },
    '小米 17系列': {
        7: 211.8, 8: 225.0, 9: 234.8, 10: 244.1, 11: 252.6, 12: 261.26,
        13: 269.41, 14: 282.83, 15: 296.92, 16: 307.55, 17: 318.43, 18: 328.7,
        19: 339.12, 20: 350.46, 21: 366.94, 22: 377.83, 23: 391.67, 24: 404.45,
        25: 415.62, 26: 426.09, 27: 435.6, 28: 444.53, 29: 452.55
    },
    'vivo X300系列': {
        5: 57.9, 6: 67.6, 7: 74.2, 8: 80.32, 9: 85.85, 10: 91.87,
        11: 97.36, 12: 102.49, 13: 109.93, 14: 116.25, 15: 122.71, 16: 129.45,
        17: 136.94, 18: 145.44, 19: 158.03, 20: 165.05, 21: 175.39, 22: 184.61,
        23: 191.93, 24: 198.25, 25: 202.47, 26: 215.65
    },
    '荣耀 Magic 8系列': {
        5: 24.8, 6: 29.8, 7: 33.2, 8: 36.3, 9: 39.29, 10: 42.53,
        11: 45.4, 12: 47.97, 13: 51.3, 14: 54.1, 15: 56.94, 16: 61.98,
        17: 66.43, 18: 70.91, 19: 76.48, 20: 79.55, 21: 84.25, 22: 88.57,
        23: 92.28, 24: 95.86, 25: 99.09, 26: 101.96
    },
    'OPPO Find X9系列': {
        4: 43.3, 5: 50.2, 6: 55.6, 7: 60.4, 8: 65.07, 9: 70.1,
        10: 74.75, 11: 79.26, 12: 85.87, 13: 91.02, 14: 96.13, 15: 101.98,
        16: 108.91, 17: 116.77, 18: 128.39, 19: 135.01, 20: 144.34, 21: 152.25,
        22: 158.75, 23: 164.56, 24: 169.28, 25: 173.65, 26: 177.14
    },
    '华为 Mate 80系列': {
        1: 37.66, 2: 75.49, 3: 100.68, 4: 123.49, 5: 146.06, 6: 179.79,
        7: 205.73, 8: 229.32, 9: 254.32, 10: 280.32, 11: 311.05, 12: 357.89,
        13: 377.96, 14: 405.48, 15: 431.16, 16: 453.01, 17: 470.89, 18: 489.26,
        19: 508.07, 20: 526.18
    }
}

import json

models_info = {}
all_data = {}

for phone, weeks_data in raw_data.items():
    x_data = list(weeks_data.keys())
    y_data = list(weeks_data.values())
    
    model = linear_regression(x_data, y_data)
    
    min_w = min(x_data)
    max_w = max(x_data)
    
    models_info[phone] = {
        'slope': round(model['slope'], 4),
        'intercept': round(model['intercept'], 4),
        'r': round(model['r'], 6),
        'r_squared': round(model['r_squared'], 6),
        'std_err': round(model['std_err'], 4),
        'min_week': min_w,
        'max_week': max_w,
        'n_samples': len(x_data)
    }
    
    data_points = []
    for w in range(1, 32):
        if w < min_w or w > max_w:
            val = predict(model, w)
            data_points.append({'week': w, 'value': format_value(val, 2), 'type': 'predicted'})
        else:
            data_points.append({'week': w, 'value': weeks_data[w], 'type': 'original'})
    
    all_data[phone] = data_points
    
    print(f"\n{'='*60}")
    print(f"【{phone}】")
    print(f"{'='*60}")
    print(f"样本数: {len(x_data)} | 数据范围: 第{min_w}周 - 第{max_w}周")
    print(f"斜率: {model['slope']:.4f} 万台/周 | 截距: {model['intercept']:.4f}")
    print(f"R²: {model['r_squared']:.6f} | r: {model['r']:.6f}")
    
    missing = [w for w in range(1, 32) if w < min_w or w > max_w]
    if missing:
        print(f"缺失周数 ({len(missing)}个): {missing}")
        print("预测值:")
        for w in sorted(missing):
            val = predict(model, w)
            print(f"  第{w}周: {format_value(val, 2)}万台")

print("\n\n" + "="*80)
print("JSON 输出")
print("="*80)

output = {
    'models': models_info,
    'data': all_data
}

print(json.dumps(output, ensure_ascii=False, indent=2))