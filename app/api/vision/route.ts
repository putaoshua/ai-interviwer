import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { base64Image } = body;

    if (!base64Image) {
      return Response.json({ text: '' });
    }

    const completion = await client.chat.completions.create({
      // 换成 DeepSeek 的视觉模型
      model: 'deepseek-v4-flash-vision-exp', 
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: '请提取这张简历图片中的所有文字信息，并整理成一段结构清晰的纯文本简历。不需要任何废话，直接输出提取结果。'
            },
            {
              type: 'image_url',
              image_url: {
                // 把前端传过来的 base64 图片数据拼装好
                url: base64Image 
              }
            }
          ]
        }
      ],
    });

    const extractedText = completion.choices[0].message.content || '';
    return Response.json({ text: extractedText });

  } catch (error: any) {
    console.error('图片识别报错了:', error);
    return Response.json({ text: '图片识别失败，请直接手动输入文字。' });
  }
}