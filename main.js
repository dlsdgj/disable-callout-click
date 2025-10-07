// Obsidian插件代码：禁用callout点击进入编辑模式
// 将此代码保存为插件文件使用

const { Plugin, MarkdownView } = require('obsidian');

class DisableCalloutClickPlugin extends Plugin {
    onload() {
        console.log('加载禁用callout点击插件');
        
        // 在应用启动时处理
        this.app.workspace.onLayoutReady(() => {
            this.disableCalloutClick();
        });
        
        // 监听布局变化
        this.registerEvent(
            this.app.workspace.on('layout-change', () => {
                setTimeout(() => {
                    this.disableCalloutClick();
                }, 100);
            })
        );
        
        // 监听文件变化
        this.registerEvent(
            this.app.workspace.on('file-open', () => {
                setTimeout(() => {
                    this.disableCalloutClick();
                }, 200);
            })
        );
        
        // 定期处理
        this.interval = setInterval(() => {
            this.disableCalloutClick();
        }, 2000);
    }
    
    onunload() {
        if (this.interval) {
            clearInterval(this.interval);
        }
        console.log('卸载禁用callout点击插件');
    }
    
    disableCalloutClick() {
        // 获取所有活动视图
        const leaves = this.app.workspace.getLeavesOfType('markdown');
        
        leaves.forEach(leaf => {
            if (leaf.view) {
                const container = leaf.view.containerEl;
                this.processCalloutsInContainer(container);
            }
        });
    }
    
    processCalloutsInContainer(container) {
        const callouts = container.querySelectorAll('.callout');
        
        callouts.forEach(callout => {
            // 标记已处理
            if (callout.hasAttribute('data-click-disabled')) {
                return;
            }
            
            callout.setAttribute('data-click-disabled', 'true');
            
            // 移除所有点击事件监听器
            const newCallout = callout.cloneNode(true);
            callout.parentNode.replaceChild(newCallout, callout);
            
            // 添加点击阻止器
            newCallout.addEventListener('click', (e) => {
                // 允许标题点击
                if (e.target.classList.contains('callout-title') || 
                    e.target.closest('.callout-title')) {
                    // 在点击标题时尝试定位剪贴板文字
                    setTimeout(() => {
                        this.locateClipboardText();
                    }, 500);
                    return;
                }
                
                // 阻止其他点击
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                return false;
            }, true);
            
            // 阻止双击
            newCallout.addEventListener('dblclick', (e) => {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                return false;
            }, true);
            
            // 隐藏编辑按钮
            const editButtons = newCallout.querySelectorAll('.edit-button, .source-button, [title*="Edit"], [aria-label*="Edit"]');
            editButtons.forEach(btn => {
                btn.style.display = 'none';
                btn.style.visibility = 'hidden';
                btn.style.pointerEvents = 'none';
            });
            
            // 添加内联样式作为保障
            newCallout.style.pointerEvents = 'none';
            const content = newCallout.querySelector('.callout-content');
            if (content) {
                content.style.pointerEvents = 'auto';
                content.style.userSelect = 'text';
            }
            const title = newCallout.querySelector('.callout-title');
            if (title) {
                title.style.pointerEvents = 'auto';
                title.style.cursor = 'pointer';
            }
        });
    }

    // 定位剪贴板文字
    async locateClipboardText() {
        console.log('开始定位剪贴板文字...');
        
        try {
            // 读取剪贴板内容
            const clipboardText = await navigator.clipboard.readText();
            if (!clipboardText.trim()) {
                console.log('剪贴板为空');
                return;
            }

            console.log('剪贴板内容:', clipboardText);

            // 获取当前活动的编辑器
            const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
            if (!activeView || !activeView.editor) {
                console.log('未找到活动编辑器');
                return;
            }

            const editor = activeView.editor;
            console.log('找到编辑器');
            
            // 获取当前选中的内容
            const selection = editor.getSelection();
            console.log('当前选中的内容长度:', selection ? selection.length : 0);
            console.log('选中内容前100字符:', selection ? selection.substring(0, 100) : '');

            if (!selection) {
                console.log('没有选中的内容');
                return;
            }

            // 在选中的内容中查找剪贴板文字
            const index = selection.indexOf(clipboardText);
            console.log('剪贴板文字在选中内容中的位置:', index);
            
            if (index === -1) {
                console.log('在选中的内容中未找到剪贴板文字');
                return;
            }

            // 获取选区的起始和结束位置
            const from = editor.getCursor('from');
            const to = editor.getCursor('to');
            console.log('选区范围:', from, to);
            
            // 简单的定位方法：在选区起始位置的基础上偏移
            const targetLine = from.line;
            const targetCh = from.ch + index;
            
            console.log('目标位置:', { line: targetLine, ch: targetCh });

            // 定位到找到的位置
            editor.setCursor(targetLine, targetCh);
            
            // 选中剪贴板文字
            const endCh = targetCh + clipboardText.length;
            editor.setSelection({line: targetLine, ch: targetCh}, {line: targetLine, ch: endCh});
            
            console.log(`已定位到剪贴板文字: 行${targetLine + 1}, 列${targetCh + 1}`);

        } catch (error) {
            console.log('读取剪贴板失败:', error);
            // 如果剪贴板API失败，尝试使用prompt作为后备方案
            this.fallbackLocateText();
        }
    }

    // 后备方案：手动输入要查找的文字
    fallbackLocateText() {
        console.log('使用后备方案');
        
        const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (!activeView || !activeView.editor) {
            return;
        }

        const editor = activeView.editor;
        const selection = editor.getSelection();
        
        if (!selection) {
            console.log('没有选中的内容');
            return;
        }

        // 简单地在选中的内容中查找第一个词
        const words = selection.trim().split(/\s+/);
        if (words.length > 0) {
            const firstWord = words[0];
            console.log('尝试定位第一个词:', firstWord);
            
            const index = selection.indexOf(firstWord);
            if (index !== -1) {
                const from = editor.getCursor('from');
                const targetLine = from.line;
                const targetCh = from.ch + index;
                
                editor.setCursor(targetLine, targetCh);
                const endCh = targetCh + firstWord.length;
                editor.setSelection({line: targetLine, ch: targetCh}, {line: targetLine, ch: endCh});
                
                console.log(`已定位到第一个词: 行${targetLine + 1}, 列${targetCh + 1}`);
            }
        }
    }
}

module.exports = DisableCalloutClickPlugin;
