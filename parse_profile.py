import re
import json
import datetime

path = r'C:\Users\USER\.gemini\antigravity\brain\82e8f68c-1a95-439c-9f2f-5b5d9cf783b9\.system_generated\steps\1539\content.md'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>(.*?)</script>', text)
if m:
    data = json.loads(m.group(1))
    scope = data.get('__DEFAULT_SCOPE__', {})
    user_detail = scope.get('webapp.user-detail', {})
    item_list = user_detail.get('itemList', [])
    print(f"Total items in itemList: {len(item_list)}")
    
    # Check if there is itemModule
    user_post = scope.get('webapp.user-post', {})
    items = user_post.get('itemList', []) or scope.get('itemList', [])
    
    # Or search all itemStruct in json
    def find_items(obj):
        found = []
        if isinstance(obj, dict):
            if 'id' in obj and 'desc' in obj and 'createTime' in obj:
                found.append(obj)
            for v in obj.values():
                found.extend(find_items(v))
        elif isinstance(obj, list):
            for v in obj:
                found.extend(find_items(v))
        return found
    
    all_items = find_items(data)
    print(f"Found {len(all_items)} video items.")
    # deduplicate by id
    unique_items = {}
    for item in all_items:
        unique_items[item['id']] = item
    
    print(f"Unique videos: {len(unique_items)}")
    for vid, item in unique_items.items():
        ct = item.get('createTime')
        dt = datetime.datetime.fromtimestamp(int(ct)) if ct else "None"
        stats = item.get('stats', {})
        print(f"ID: {vid} | Time: {dt} | Views: {stats.get('playCount')} | Desc: {item.get('desc')[:60]}...")
else:
    print("UNIVERSAL DATA script not found")
