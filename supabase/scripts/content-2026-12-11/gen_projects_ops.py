import json, importlib.util, sys
spec = importlib.util.spec_from_file_location('c', sys.argv[1]); c = importlib.util.module_from_spec(spec); spec.loader.exec_module(c)
ops = []
for slug, p in c.P.items():
    v = {}
    if 'short_en' in p: v['short_description'] = p['short_en']
    if 'short_pt' in p: v['short_description_pt'] = p['short_pt']
    if 'highlight_en' in p: v['highlight'] = p['highlight_en']
    if 'highlight_pt' in p: v['highlight_pt'] = p['highlight_pt']
    if 'body_en' in p: v['description'] = {'raw': '', 'text': p['body_en']}
    if 'body_pt' in p: v['description_pt'] = {'raw': '', 'text': p['body_pt']}
    ops.append({'op': 'project', 'slug': slug, 'values': v})
    for i, s in enumerate(p['sections']):
        tp = c.T.get(s['title'], s['title']); is_text = s['type'] == 'TEXT'
        if s.get('create'):
            ops.append({'op': 'insert', 'slug': slug, 'order': i, 'values': {
                'type': s['type'], 'title': s['title'], 'title_pt': tp,
                'description': {'raw': '', 'text': s['en']} if is_text else {},
                'description_pt': {'raw': '', 'text': s['pt']} if is_text else None,
                'items': s.get('items_en', []), 'items_pt': s.get('items_pt'), 'images': []}})
            continue
        v = {'title_pt': tp}
        if 'en' in s: v['description'] = {'raw': '', 'text': s['en']}
        if 'pt' in s: v['description_pt'] = {'raw': '', 'text': s['pt']}
        if 'items_en' in s: v['items'] = s['items_en']
        if 'items_pt' in s: v['items_pt'] = s['items_pt']
        ops.append({'op': 'section', 'slug': slug, 'type': s['type'], 'title': s['title'], 'values': v})
for slug, f in c.NUMBER_FIXES.items():
    ops.append({'op': 'project', 'slug': slug, 'values': {'short_description': f['short_en']}})
json.dump(ops, open(sys.argv[2], 'w'), ensure_ascii=False)
print(len(ops), 'ops')
