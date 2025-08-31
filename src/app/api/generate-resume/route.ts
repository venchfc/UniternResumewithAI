import OpenAI from 'openai';
import { NextRequest, NextResponse } from 'next/server';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }
// model gpt 40 mini
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a professional resume generator. Extract information from the user's input and return it as a JSON object with these exact fields:
          - fullName: string (extract full name if mentioned)
          - email: string (extract email if mentioned)
          - phone: string (extract phone number if mentioned)
          - location: string (extract location/address if mentioned)
          - summary: string (create a brief professional summary based on the information provided)
          - experiences: array of objects with {company, position, startDate, endDate, description}
          - educations: array of objects with {school, program, startDate, endDate}
          - skills: array of strings (technical and professional skills)
          - projects: array of objects with {name, description}

          IMPORTANT RULES:
          1. ONLY include information that was actually mentioned in the user's input
          2. If no information is provided for a field, omit it from the response
          3. Do NOT make up or assume information
          4. For dates, only use dates that were explicitly mentioned
          5. Keep descriptions factual and based only on provided information
          6. Return valid JSON only, no additional text

          Example response:
          {
            "fullName": "John Doe",
            "email": "john@email.com",
            "skills": ["JavaScript", "React"],
            "experiences": [
              {
                "company": "Tech Corp",
                "position": "Developer",
                "startDate": "",
                "endDate": "",
                "description": "Developer at Tech Corp."
              }
            ]
          }`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.1,
      max_tokens: 1500,
    });

    const responseContent = completion.choices[0]?.message?.content;
    
    if (!responseContent) {
      throw new Error('No response from OpenAI');
    }

    // Parse the JSON response
    const resumeData = JSON.parse(responseContent);

    return NextResponse.json(resumeData);

  } catch (error) {
    console.error('OpenAI API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate resume data' }, 
      { status: 500 }
    );
  }
}
