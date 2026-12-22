// Strings live beside the settings surface; plugin metadata is in locale/*.json.
export const dict = {
  zh: {
    nav: 'Moodpaper', title: '壁纸情绪', subtitle: '让每天的工作台，有一点喜欢的颜色。', on: '启用壁纸', off: '关闭壁纸',
    today: '今日一帧', daily: '每日一帧', gallery: '静帧集', search: '寻找壁纸', set: '设为壁纸', dailySet: '跟随每日', pinned: '已固定',
    refresh: '换一种眼光', tomorrow: '明日预告', source: '在 Unsplash 查看', credits: '摄影来自 Unsplash', loading: '正在布置桌面…',
    paletteTitle: '取色于景', paletteBody: '从这张照片里取出主调与强调色，让面板、按钮和文字自然相配。', waiting: '读取壁纸的颜色…', sampled: '已从这张壁纸取色',
    surface: '质感', veil: '柔和蒙层', blur: '背景柔焦', veilHint: '增加蒙层会让文字更清晰，壁纸更淡；文字对比度会单独守住。', low: '清透', high: '柔和',
    keyTitle: '你的 Unsplash 取景器', keyBody: '自定义搜索需要你自己的 Access Key。密钥只保存在本机 DSH 主机凭据库，不写进壁纸、配置或浏览器存储。', keyPlaceholder: '粘贴 Access Key', saveKey: '保存密钥', saved: '密钥已保存', notSaved: '尚未保存密钥', removeKey: '忘记密钥',
    queryPlaceholder: '试试：雾林、湖面、海岸、抽象…', searchButton: '搜索', searching: '正在取景…', noResults: '没有找到横幅风景，换个关键词试试。', searchHint: '在 Unsplash 的免费风景照片中寻找。仅显示横屏。', next: '再取一页', noMore: '已经看到这里了', needKey: '先在下方「你的 Unsplash 取景器」里保存 Access Key，再开始搜索。', keyError: '没有接受这枚密钥，请确认复制的是 Access Key。', rateError: '搜索额度已用尽或请求太频繁，歇一会儿再试。', upstreamError: 'Unsplash 暂时没有回应，壁纸还在，稍后再试。', badInput: '图片或保存的数据无效。', retry: '再试一次',
    reset: '恢复默认外观', done: '已恢复原主题', pinTip: '点选任意一张照片，配色会跟着它走。', rendering: '正在读取这张照片的明暗…', previewError: '这张图片暂时取不到，请检查网络。可以继续使用当前壁纸。', removeTitle: '忘记密钥', removeBody: '只删除本机保存的 Unsplash Access Key，壁纸与配色仍会保留。', confirm: '删除', cancel: '取消',
    initialLabel: '已选壁纸', note: '更换或停用后，你的界面会立即恢复。', successSave: '已保存', successPin: '已换上新壁纸。', successDaily: '已回到每日推荐。', successOff: '已关闭壁纸并还原原主题。', successReset: '已恢复默认外观。', todayTag: '今天', rating: '色彩', accent: '强调色', unsplash: '由 Unsplash 提供照片', privacy: '照片从 Unsplash 加载，取色在本机完成。', free: '无需密钥', fallback: '实时取色未完成，已启用这张图的柔和配色。', browserPreview: '壁纸预览'
  },
  en: {
    nav: 'Moodpaper', title: 'Moodpaper', subtitle: 'A little more of what you love, behind the work.', on: 'Enable wallpaper', off: 'Turn off wallpaper',
    today: 'Today’s frame', daily: 'Daily frames', gallery: 'Quiet collection', search: 'Find a photograph', set: 'Set wallpaper', dailySet: 'Use daily', pinned: 'Pinned',
    refresh: 'See fresh tones', tomorrow: 'Tomorrow', source: 'View on Unsplash', credits: 'Photography from Unsplash', loading: 'Unfolding your workspace…',
    paletteTitle: 'Colour, derived from light', paletteBody: 'Dominant tones from this photograph shape surfaces, controls and text as one palette.', waiting: 'Reading the photograph’s colours…', sampled: 'Colours sampled from this wallpaper',
    surface: 'Atmosphere', veil: 'Quiet overlay', blur: 'Soft focus', veilHint: 'A stronger overlay calms the wallpaper for the words. Text contrast is protected separately.', low: 'Clear', high: 'Soft',
    keyTitle: 'Your Unsplash viewfinder', keyBody: 'Search needs your own Access Key. It rests in DSH’s host credential store only — never in a wallpaper, config or browser storage.', keyPlaceholder: 'Paste Access Key', saveKey: 'Save key', saved: 'Key saved', notSaved: 'No key saved', removeKey: 'Forget key',
    queryPlaceholder: 'Try: mist, lake, coast, abstract…', searchButton: 'Search', searching: 'Developing photographs…', noResults: 'No landscape photographs found. Try another search.', searchHint: 'Find free landscape photographs on Unsplash.', next: 'See more', noMore: 'You’ve reached the end', needKey: 'Save an Access Key in “Your Unsplash viewfinder” below to start searching.', keyError: 'That key wasn’t accepted. Check that it’s an Unsplash Access Key.', rateError: 'Search limit reached or too many requests. Try again a little later.', upstreamError: 'Unsplash isn’t responding right now. Your wallpaper is still here.', badInput: 'That image or saved data isn’t valid.', retry: 'Try again',
    reset: 'Restore original look', done: 'Original theme restored', pinTip: 'Choose a photograph; the palette follows it.', rendering: 'Reading the photograph’s light…', previewError: 'We couldn’t fetch this photograph. Check your connection and keep your current wallpaper.', removeTitle: 'Forget key', removeBody: 'Only the Access Key stored on this machine is removed. Your wallpaper and colours stay.', confirm: 'Remove', cancel: 'Cancel',
    initialLabel: 'Selected wallpaper', note: 'Switch or disable to return to your original theme immediately.', successSave: 'Saved', successPin: 'New wallpaper, new colours.', successDaily: 'Back to the daily pick.', successOff: 'Wallpaper off. Original theme restored.', successReset: 'Original look restored.', todayTag: 'Today', rating: 'Colours', accent: 'Accent', unsplash: 'Photography hosted by Unsplash', privacy: 'Photos load from Unsplash. Colour sampling stays on this device.', free: 'No key needed', fallback: 'Live sampling didn’t finish; a gentle palette for this photo is active.', browserPreview: 'Wallpaper preview'
  }
}
