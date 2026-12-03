import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, personality, history, resume } = body;

    // ==========================
    // 动作一：生成面试评估报告
    // ==========================
    if (action === 'generate_report') {
      const reportPrompt = `
        你是一个专业的面试评估专家。请根据以下面试对话记录，给候选人出具一份评估报告。
        对话记录：
        ${history.map((h: any) => `${h.role === 'user' ? '候选人' : '面试官'}: ${h.content}`).join('\n')}
        
        请严格按照以下 JSON 格式输出（不要输出任何多余的文字或 Markdown 符号）：
        {
          "score": 打分（0-100的整数）,
          "weakness": "指出候选人最大的一个弱点（一句话，比如：缺乏具体数据支撑、逻辑不够清晰等）",
          "drill_question": "针对这个弱点，出一道专项训练题让候选人重新回答"
        }
      `;
      const completion = await client.chat.completions.create({
        model: 'deepseek-v4-flash-vision-exp',
        messages: [{ role: 'user', content: reportPrompt }],
        response_format: { type: "json_object" } // 强制返回 JSON
      });
      return Response.json(JSON.parse(completion.choices[0].message.content || '{}'));
    }

    // ==========================
    // 动作二：正常的面试对话
    // ==========================
    let systemPrompt = '';
    if (personality === '温和引导型') {
      systemPrompt = '你是一个温和的面试官。如果学生不知道说什么，给予鼓励和引导。一次只问一个问题。';
    } else if (personality === '压力追问型') {
      systemPrompt = '你是一个压力面试官，语气严肃。针对学生的回答，必须连续追问细节，如果回答含糊，直接指出问题。一次只问一个问题。';
    } else {
      systemPrompt = '你是一个沉默观察型面试官。只提问，不作评价，直接问下一个问题。一次只问一个问题。';
    }

    // 如果用户输入了简历背景，把它加进提示词里
    if (resume) {
      systemPrompt += `\n\n候选人的背景信息如下，请结合背景进行提问：\n${resume}`;
    }

    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      ...history
    ];

    if (history.length === 0) {
      messages.push({ role: 'user', content: '面试开始，请先让我做自我介绍。' });
    }

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: messages,
    });
    
    return Response.json({ content: completion.choices[0].message.content });
  } catch (error: any) {
    console.error('DeepSeek 报错了:', error);
    return Response.json({ content: '接口报错了，请查看终端。' });
  }
}