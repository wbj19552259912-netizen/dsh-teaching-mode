// 教师模式交互题卡：把正文里的 ```teaching-quiz 代码块渲染成可点击卡片。
// 组件挂在 Markdown fence 槽上，key = teaching-quiz；代码块内容必须是 JSON：
// {"id":"q1","question":"题干……","options":["选项一","选项二"],"answer":"A"}
window.__ModuleLoader__.load({
  id: 'dsh-teaching-quiz',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useRef } = React;
    const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const ACCENT = '#247bbf';

    // 宽容解析：不是合法 JSON 或选项不足两项时返回 null，回退显示原始代码块。
    function parseQuiz(code) {
      try {
        const data = JSON.parse(code);
        if (!data || typeof data !== 'object') return null;
        if (!Array.isArray(data.options) || data.options.length < 2) return null;
        return {
          id: typeof data.id === 'string' ? data.id : '',
          question: String(data.question || ''),
          options: data.options.map((item) => String(item)),
        };
      } catch (err) {
        return null;
      }
    }

    function answerText(quiz, index) {
      const letter = LETTERS[index] || String(index + 1);
      const head = quiz.id ? '卡片作答[' + quiz.id + ']' : '卡片作答';
      return head + '：' + letter + '．' + quiz.options[index];
    }

    function QuizCard(props) {
      const quiz = props.quiz;
      const [picked, setPicked] = useState(-1);
      const [status, setStatus] = useState('idle');
      const [error, setError] = useState('');
      const busy = useRef(false);

      const choose = async (index) => {
        if (busy.current) return;
        busy.current = true;
        setPicked(index);
        setStatus('sending');
        try {
          await props.submit(answerText(quiz, index), props.sessionId);
          setStatus('sent');
        } catch (err) {
          busy.current = false;
          setStatus('failed');
          setError(String((err && err.message) || err));
        }
      };

      const cardStyle = {
        margin: '10px 0', padding: '14px 16px', borderRadius: '10px',
        border: '1px solid rgba(127, 127, 127, 0.28)',
        background: 'rgba(127, 127, 127, 0.06)',
        color: 'inherit',
      };

      const optionStyle = (index) => ({
        display: 'flex', alignItems: 'flex-start', gap: '10px',
        width: '100%', boxSizing: 'border-box', margin: '6px 0', padding: '9px 12px',
        borderRadius: '8px', cursor: status === 'idle' ? 'pointer' : 'default',
        border: '1px solid ' + (picked === index ? ACCENT : 'rgba(127, 127, 127, 0.3)'),
        background: picked === index ? 'rgba(36, 123, 191, 0.14)' : 'rgba(127, 127, 127, 0.05)',
        color: 'inherit', textAlign: 'left', font: 'inherit', lineHeight: '1.6',
        opacity: status !== 'idle' && picked !== index ? 0.55 : 1,
      });

      const badgeStyle = (index) => ({
        flex: '0 0 auto', minWidth: '22px', height: '22px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: picked === index ? ACCENT : 'transparent',
        border: '1px solid currentColor', fontSize: '12px', fontWeight: 600,
        color: picked === index ? '#ffffff' : 'inherit',
      });

      const note = status === 'sent'
        ? '已提交，等老师批改。'
        : status === 'failed'
          ? '提交失败：' + error
          : status === 'sending'
            ? '正在提交…'
            : '点一个选项作答';

      return h('div', { style: cardStyle, 'data-teaching-quiz': quiz.id || 'quiz' },
        h('div', { style: { fontSize: '12px', opacity: 0.7, marginBottom: '6px' } }, '课堂小测'),
        quiz.question ? h('div', { style: { fontSize: '14px', fontWeight: 600, marginBottom: '8px', whiteSpace: 'pre-wrap' } }, quiz.question) : null,
        quiz.options.map((option, index) => h('button', {
          key: String(index),
          type: 'button',
          style: optionStyle(index),
          onClick: () => { choose(index); },
          disabled: status !== 'idle',
        },
          h('span', { style: badgeStyle(index) }, LETTERS[index] || String(index + 1)),
          h('span', { style: { flex: '1 1 auto', whiteSpace: 'pre-wrap' } }, option),
        )),
        h('div', { style: { fontSize: '12px', opacity: 0.7, marginTop: '8px' } }, note),
      );
    }

    return {
      inject: ['slots', 'remote', 'remote.session'],
      apply(ctx) {
        // 点击选项后，用一条普通用户消息把答案送回 Agent 继续批改。
        const submit = async (text, sessionId) => {
          let session;
          try {
            session = ctx.remote && ctx.remote.session;
          } catch (error) {
            throw new Error('题卡未接上会话通道（remote.session 不可用）');
          }
          if (!session || typeof session.prompt !== 'function') {
            throw new Error('当前 DSH 版本不支持 session.prompt');
          }
          const uuid = (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function')
            ? globalThis.crypto.randomUUID()
            : 'quiz-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
          await session.prompt({
            requestId: uuid,
            sessionId,
            mode: 'queue',
            content: [{ type: 'text', text }],
          });
        };

        ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
          name: 'conversation.chat.markdown.fence',
          key: 'teaching-quiz',
          id: 'teaching-quiz',
        }, (props) => {
          if (props.streaming) return props.children;
          const quiz = parseQuiz(props.code);
          if (!quiz) return props.children;
          return h(QuizCard, { quiz: quiz, sessionId: props.sessionId, submit: submit });
        }));
      },
    };
  },
});