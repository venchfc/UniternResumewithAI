
"use client";
import React, { useState, useRef, useMemo } from "react";
import "./ResumeHelper.css";
import jsPDF from "jspdf";

type Experience = {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
};

type Education = {
  school: string;
  program: string;
  startDate: string;
  endDate: string;
};

type Project = {
  name: string;
  description: string;
};

export default function ResumeHelper() {
  const [activeTab, setActiveTab] = useState<
    "Personal" | "Experience" | "Education" | "Skills" | "Projects" | "AI Generator"
  >("Personal");

  // Personal
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [summary, setSummary] = useState("");

  // Experience
  const [expDraft, setExpDraft] = useState<Experience>({
    company: "",
    position: "",
    startDate: "",
    endDate: "",
    description: "",
  });
  const [experiences, setExperiences] = useState<Experience[]>([]);

  // Education
  const [eduDraft, setEduDraft] = useState<Education>({
    school: "",
    program: "",
    startDate: "",
    endDate: "",
  });
  const [educations, setEducations] = useState<Education[]>([]);

  // Skills
  const [skillDraft, setSkillDraft] = useState("");
  const [skills, setSkills] = useState<string[]>([]);

  // Projects
  const [projDraft, setProjDraft] = useState<Project>({ name: "", description: "" });
  const [projects, setProjects] = useState<Project[]>([]);

  // AI Generation staate
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const previewRef = useRef<HTMLDivElement | null>(null);

  const canAddExperience = useMemo(
    () => !!(expDraft.company && expDraft.position && expDraft.startDate),
    [expDraft]
  );
  const canAddEducation = useMemo(
    () => !!(eduDraft.school && eduDraft.program && eduDraft.startDate),
    [eduDraft]
  );
  const canAddSkill = useMemo(() => skillDraft.trim().length > 0, [skillDraft]);
  const canAddProject = useMemo(() => !!projDraft.name.trim(), [projDraft]);

  // AI Resume Generator Functions
  const generateAIResume = async () => {
    if (!aiPrompt.trim()) return;
    
    setIsGenerating(true);
    try {
      // Calling OpenAI API
      const apiResponse = await fetch('/api/generate-resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: aiPrompt }),
      });

      if (!apiResponse.ok) {
        throw new Error(`API error: ${apiResponse.status}`);
      }

      const response = await apiResponse.json();
      
      // Parse and set the generated data
      setFullName(response.fullName || "");
      setEmail(response.email || "");
      setPhone(response.phone || "");
      setLocation(response.location || "");
      setSummary(response.summary || "");
      setExperiences(response.experiences || []);
      setEducations(response.educations || []);
      setSkills(response.skills || []);
      setProjects(response.projects || []);
      
      setAiPrompt(""); // Clear the prompt
    } catch (error) {
      console.error("AI generation failed:", error);
      alert("Failed to generate resume. Please check your API key and and network connection");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGeneratePDF = async () => {
    // Create a new PDF with 8.5" x 14" size ng long bond paper
    const pdf = new jsPDF({ 
      unit: "pt", 
      format: [612, 1008], // 8.5" x 14" in points (72 points per inch)
      orientation: "portrait" 
    });

    const pageWidth = pdf.internal.pageSize.getWidth(); // 612 pt

    // Margins for long bond paper
    const leftMargin = 50;
    const rightMargin = 50;
    const topMargin = 50;
    let currentY = topMargin;
    
    const contentWidth = pageWidth - leftMargin - rightMargin;
    
    // Helper function to add text with word wrapping
    const addText = (text: string, x: number, y: number, options: { fontSize?: number; fontStyle?: string; maxWidth?: number } = {}) => {
      const fontSize = options.fontSize || 11;
      const fontStyle = options.fontStyle || 'normal';
      const maxWidth = options.maxWidth || contentWidth;
      
      pdf.setFontSize(fontSize);
      pdf.setFont('times', fontStyle);
      
      if (text.length === 0) return y;
      
      const lines = pdf.splitTextToSize(text, maxWidth);
      
      lines.forEach((line: string, index: number) => {
        pdf.text(line, x, y + (index * (fontSize + 2)));
      });
      
      return y + (lines.length * (fontSize + 2));
    };
    
    // Header Name and Contact
    pdf.setFontSize(18);
    pdf.setFont('times', 'bold');
    const nameWidth = pdf.getTextWidth(fullName || "Your Name");
    pdf.text(fullName || "Your Name", (pageWidth - nameWidth) / 2, currentY);
    currentY += 25;
    
    // Contact Information
    const contactInfo = [email, phone, location].filter(Boolean).join(' • ');
    if (contactInfo) {
      pdf.setFontSize(11);
      pdf.setFont('times', 'normal');
      const contactWidth = pdf.getTextWidth(contactInfo);
      pdf.text(contactInfo, (pageWidth - contactWidth) / 2, currentY);
      currentY += 20;
    }
    
    // Summary Section
    if (summary.trim()) {
      currentY += 10;
      pdf.setFontSize(12);
      pdf.setFont('times', 'bold');
      pdf.text('SUMMARY', leftMargin, currentY);
      currentY += 15;
      
      // Add underline
      pdf.line(leftMargin, currentY - 5, pageWidth - rightMargin, currentY - 5);
      currentY += 5;
      
      currentY = addText(summary, leftMargin, currentY, { fontSize: 11 });
      currentY += 15;
    }
    
    // Experience Section
    if (experiences.length > 0) {
      pdf.setFontSize(12);
      pdf.setFont('times', 'bold');
      pdf.text('EXPERIENCE', leftMargin, currentY);
      currentY += 15;
      
      // Add underline
      pdf.line(leftMargin, currentY - 5, pageWidth - rightMargin, currentY - 5);
      currentY += 10;
      
      experiences.forEach((exp) => {
        if (exp.company || exp.position) {
          // Job Title and Company - make sure it doesn't go too far right
          pdf.setFontSize(11);
          pdf.setFont('times', 'bold');
          const jobTitle = `${exp.position || ''}${exp.company ? ` - ${exp.company}` : ''}`;
          
          // Calculate available width for job title (leave space for dates)
          const dateSpace = 120; // Reserve space for dates
          const titleMaxWidth = contentWidth - dateSpace;
          
          // Split job title if too long
          const titleLines = pdf.splitTextToSize(jobTitle, titleMaxWidth);
          titleLines.forEach((line: string, index: number) => {
            pdf.text(line, leftMargin, currentY + (index * 12));
          });
          
          // Dates on the right - ensure they don't overlap
          if (exp.startDate || exp.endDate) {
            const dateText = `${exp.startDate || ''} - ${exp.endDate || ''}`;
            pdf.setFontSize(10);
            pdf.setFont('times', 'normal');
            const dateWidth = pdf.getTextWidth(dateText);
            pdf.text(dateText, pageWidth - rightMargin - dateWidth, currentY);
          }
          
          currentY += Math.max(titleLines.length * 12, 15);
          
          // Description
          if (exp.description) {
            currentY = addText(exp.description, leftMargin + 20, currentY, { fontSize: 10 });
            currentY += 10;
          }
          
          currentY += 5; // Add some spacing between experiences
        }
      });
      currentY += 15; // Add space after experience section
    }
    
    // Education Section
    if (educations.length > 0) {
      pdf.setFontSize(12);
      pdf.setFont('times', 'bold');
      pdf.text('EDUCATION', leftMargin, currentY);
      currentY += 15;
      
      // Add underline
      pdf.line(leftMargin, currentY - 5, pageWidth - rightMargin, currentY - 5);
      currentY += 10;
      
      educations.forEach((edu) => {
        if (edu.school || edu.program) {
          // Program name first (bold)
          if (edu.program) {
            pdf.setFontSize(11);
            pdf.setFont('times', 'bold');
            pdf.text(edu.program, leftMargin, currentY);
            
            // Dates on the right aligned with program name
            if (edu.startDate || edu.endDate) {
              let dateText = '';
              if (edu.startDate && edu.endDate) {
                dateText = `${edu.startDate} - ${edu.endDate}`;
              } else if (edu.startDate) {
                dateText = `${edu.startDate} - Present`;
              } else if (edu.endDate) {
                dateText = `Graduated ${edu.endDate}`;
              }
              
              if (dateText) {
                pdf.setFontSize(10);
                pdf.setFont('times', 'normal');
                const dateWidth = pdf.getTextWidth(dateText);
                pdf.text(dateText, pageWidth - rightMargin - dateWidth, currentY);
              }
            }
            currentY += 15;
          }
          
          // University/School name second (normal font, slightly indented)
          if (edu.school) {
            pdf.setFontSize(10);
            pdf.setFont('times', 'normal');
            pdf.text(edu.school, leftMargin + 10, currentY);
            currentY += 12;
          }
          
          currentY += 8; // Add spacing between education entries
        }
      });
      currentY += 10; // Add space after education section
    }
    
    // Skills Section
    if (skills.length > 0) {
      pdf.setFontSize(12);
      pdf.setFont('times', 'bold');
      pdf.text('SKILLS', leftMargin, currentY);
      currentY += 15;
      
      // Add underline
      pdf.line(leftMargin, currentY - 5, pageWidth - rightMargin, currentY - 5);
      currentY += 10;
      
      // Create bullet points for skills
      skills.forEach((skill) => {
        if (skill.trim()) {
          pdf.setFontSize(11);
          pdf.setFont('times', 'normal');
          pdf.text('•', leftMargin + 10, currentY);
          pdf.text(skill, leftMargin + 25, currentY);
          currentY += 15;
        }
      });
      currentY += 5;
    }
    
    // Projects Section
    if (projects.length > 0) {
      pdf.setFontSize(12);
      pdf.setFont('times', 'bold');
      pdf.text('PROJECTS', leftMargin, currentY);
      currentY += 15;
      
      // Add underline
      pdf.line(leftMargin, currentY - 5, pageWidth - rightMargin, currentY - 5);
      currentY += 10;
      
      projects.forEach((project) => {
        if (project.name) {
          pdf.setFontSize(11);
          pdf.setFont('times', 'bold');
          pdf.text(project.name, leftMargin, currentY);
          currentY += 15;
          
          if (project.description) {
            currentY = addText(project.description, leftMargin + 20, currentY, { fontSize: 10 });
            currentY += 10;
          }
        }
      });
    }
    
    pdf.save(`${fullName || "resume"}.pdf`);
  };

  return (
    <div className="rh-root">
      <header className="rh-topbar">
        <div className="rh-brand">Resume Helper</div>
        <nav className="rh-tabs">
          {(["Personal", "Experience", "Education", "Skills", "Projects", "AI Generator"] as const).map(
            (t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`rh-tab ${activeTab === t ? "active" : ""}`}
              >
                {t}
              </button>
            )
          )}
        </nav>
        <div className="rh-actions">
          <button className="rh-btn primary" onClick={handleGeneratePDF}>
            📄 Generate PDF
          </button>
        </div>
      </header>

      <main className="rh-main">
        {/* LEFT column (forms) */}
        <section className="rh-left">
          {activeTab === "Personal" && (
            <div className="rh-card">
              <h3 className="rh-section-title">👤 Personal Information</h3>

              <label className="rh-label">
                Full Name
                <input className="rh-input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </label>

              <label className="rh-label">
                Email
                <input className="rh-input" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>

              <label className="rh-label">
                Phone
                <input className="rh-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </label>

              <label className="rh-label">
                Location
                <input className="rh-input" value={location} onChange={(e) => setLocation(e.target.value)} />
              </label>

              <label className="rh-label">
                Summary
                <textarea className="rh-textarea" value={summary} onChange={(e) => setSummary(e.target.value)} />
              </label>

            </div>
          )}

          {activeTab === "Experience" && (
            <div className="rh-card">
              <h3 className="rh-section-title">💼 Work Experience</h3>

              <label className="rh-label">
                Company
                <input className="rh-input" value={expDraft.company} onChange={(e) => setExpDraft({ ...expDraft, company: e.target.value })} />
              </label>

              <label className="rh-label">
                Position
                <input className="rh-input" value={expDraft.position} onChange={(e) => setExpDraft({ ...expDraft, position: e.target.value })} />
              </label>

              <div className="rh-grid-2">
                <label className="rh-label">
                  Start Date
                  <input type="month" className="rh-input" value={expDraft.startDate} onChange={(e) => setExpDraft({ ...expDraft, startDate: e.target.value })} />
                </label>
                <label className="rh-label">
                  End Date
                  <input type="month" className="rh-input" value={expDraft.endDate} onChange={(e) => setExpDraft({ ...expDraft, endDate: e.target.value })} />
                </label>
              </div>

              <label className="rh-label">
                Job Description
                <textarea className="rh-textarea" value={expDraft.description} onChange={(e) => setExpDraft({ ...expDraft, description: e.target.value })} />
              </label>

              <div className="rh-row space-between">
                <button
                  className="rh-btn"
                  disabled={!canAddExperience}
                  onClick={() => {
                    if (!canAddExperience) return;
                    setExperiences((prev) => [...prev, expDraft]);
                    setExpDraft({ company: "", position: "", startDate: "", endDate: "", description: "" });
                  }}
                >
                  ➕ Add Experience
                </button>
                <button className="rh-btn ghost" onClick={() => setExperiences([])} disabled={experiences.length === 0}>
                  Clear All
                </button>
              </div>

              {experiences.length > 0 && (
                <div className="rh-list">
                  {experiences.map((e, idx) => (
                    <div className="rh-list-item" key={idx}>
                      <div>
                        <div className="bold">{e.position} — {e.company}</div>
                        <div className="muted">{e.startDate || ""} — {e.endDate || "Present"}</div>
                      </div>
                      <div>
                        <button className="rh-btn ghost" onClick={() => setExperiences(experiences.filter((_, i) => i !== idx))}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {activeTab === "Education" && (
            <div className="rh-card">
              <h3 className="rh-section-title">🎓 Education</h3>

              <label className="rh-label">
                School
                <input className="rh-input" value={eduDraft.school} onChange={(e) => setEduDraft({ ...eduDraft, school: e.target.value })} />
              </label>

              <label className="rh-label">
                Program
                <input className="rh-input" value={eduDraft.program} onChange={(e) => setEduDraft({ ...eduDraft, program: e.target.value })} />
              </label>

              <div className="rh-grid-2">
                <label className="rh-label">
                  Start Date
                  <input type="month" className="rh-input" value={eduDraft.startDate} onChange={(e) => setEduDraft({ ...eduDraft, startDate: e.target.value })} />
                </label>
                <label className="rh-label">
                  End Date
                  <input type="month" className="rh-input" value={eduDraft.endDate} onChange={(e) => setEduDraft({ ...eduDraft, endDate: e.target.value })} />
                </label>
              </div>

              <div className="rh-row space-between">
                <button
                  className="rh-btn"
                  disabled={!canAddEducation}
                  onClick={() => {
                    if (!canAddEducation) return;
                    setEducations((prev) => [...prev, eduDraft]);
                    setEduDraft({ school: "", program: "", startDate: "", endDate: "" });
                  }}
                >
                  ➕ Add Education
                </button>
                <button className="rh-btn ghost" onClick={() => setEducations([])} disabled={educations.length === 0}>
                  Clear All
                </button>
              </div>

              {educations.length > 0 && (
                <div className="rh-list">
                  {educations.map((ed, idx) => (
                    <div className="rh-list-item" key={idx}>
                      <div>
                        <div className="bold">{ed.school}</div>
                        <div className="muted">{ed.program} • {ed.startDate} — {ed.endDate}</div>
                      </div>
                      <div>
                        <button className="rh-btn ghost" onClick={() => setEducations(educations.filter((_, i) => i !== idx))}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {activeTab === "Skills" && (
            <div className="rh-card">
              <h3 className="rh-section-title">⚡ Skills & Expertise</h3>
              <div className="rh-inline">
                <input className="rh-input" value={skillDraft} onChange={(e) => setSkillDraft(e.target.value)} />
                <button className="rh-btn" disabled={!canAddSkill} onClick={() => { if (!canAddSkill) return; setSkills((p) => [...p, skillDraft.trim()]); setSkillDraft(""); }}>➕ Add Skill</button>
              </div>

              <div className="rh-skill-list">
                {skills.map((s, idx) => (
                  <span className="rh-skill" key={idx}>
                    {s}
                    <button className="rh-skill-del" onClick={() => setSkills(skills.filter((_, i) => i !== idx))}>×</button>
                  </span>
                ))}
              </div>

            </div>
          )}

          {activeTab === "Projects" && (
            <div className="rh-card">
              <h3 className="rh-section-title">🚀 Projects & Portfolio</h3>

              <label className="rh-label">
                Project Name
                <input className="rh-input" value={projDraft.name} onChange={(e) => setProjDraft({ ...projDraft, name: e.target.value })} />
              </label>

              <label className="rh-label">
                Description
                <textarea className="rh-textarea" value={projDraft.description} onChange={(e) => setProjDraft({ ...projDraft, description: e.target.value })} />
              </label>

              <div className="rh-row space-between">
                <button className="rh-btn" disabled={!canAddProject} onClick={() => { if (!canAddProject) return; setProjects((p) => [...p, projDraft]); setProjDraft({ name: "", description: "" }); }}>➕ Add Project</button>
                <button className="rh-btn ghost" onClick={() => setProjects([])} disabled={projects.length === 0}>Clear All</button>
              </div>

              {projects.length > 0 && (
                <div className="rh-list">
                  {projects.map((p, idx) => (
                    <div className="rh-list-item" key={idx}>
                      <div>
                        <div className="bold">{p.name}</div>
                        <div className="muted">{p.description}</div>
                      </div>
                      <div>
                        <button className="rh-btn ghost" onClick={() => setProjects(projects.filter((_, i) => i !== idx))}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              </div>
          )}

          {activeTab === "AI Generator" && (
            <div className="rh-card">
              <h3 className="rh-section-title">🤖 AI Resume Generator</h3>
              <p style={{ marginBottom: '16px', fontSize: '14px', color: '#666' }}>
                Describe yourself &apos; 
                The AI will generate a complete resume for you.
              </p>
              
              <label className="rh-label">
                Tell me about yourself (education, experience, skills, projects etc.)
                <textarea 
                  className="rh-textarea" 
                  value={aiPrompt} 
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Example: I&apos;m a software developer with 3 years experience in React and Node.js. I&apos;ve worked on e-commerce platforms and want to transition to fintech. My skills include JavaScript, Python, and cloud technologies..."
                  style={{ minHeight: '120px' }}
                />
              </label>

              <div className="rh-row">
                <button 
                  className="rh-btn primary" 
                  onClick={generateAIResume}
                  disabled={!aiPrompt.trim() || isGenerating}
                  style={{ minWidth: '150px' }}
                >
                  {isGenerating ? "Generating..." : "Generate Resume"}
                </button>
              </div>

              {isGenerating && (
                <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f0f9ff', border: '1px solid #0ea5e9', borderRadius: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '16px', height: '16px', border: '2px solid #0ea5e9', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <span style={{ fontSize: '14px', color: '#0ea5e9' }}>AI is generating your resume...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>        {/* RIGHT column (preview) */}
        <aside className="rh-right">
          <div className="rh-preview-header">SAMPLE PREVIEW</div>
          <div className="rh-preview" ref={previewRef}>
            <div className="resume-paper">
              <div className="rp-header">
                <div>
                  <div className="rp-name">{fullName || "Your Name"}</div>
                  <div className="rp-contact">{[email, phone, location].filter(Boolean).join(" • ")}</div>
                </div>
                <div className="rp-badge">Resume</div>
              </div>

              {summary && (
                <section className="rp-section">
                  <div className="rp-title">SUMMARY</div>
                  <div className="rp-body">{summary}</div>
                </section>
              )}

              {experiences.length > 0 && (
                <section className="rp-section">
                  <div className="rp-title">EXPERIENCE</div>
                  <div className="rp-list">
                    {experiences.map((e, idx) => (
                      <div className="rp-item" key={idx}>
                        <div className="rp-item-head">
                          <div className="bold">{e.position}</div>
                          <div className="rp-date">{e.startDate}{e.endDate ? ` — ${e.endDate}` : ""}</div>
                        </div>
                        <div className="muted">{e.company}</div>
                        {e.description && <div className="rp-body">{e.description}</div>}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {educations.length > 0 && (
                <section className="rp-section">
                  <div className="rp-title">EDUCATION</div>
                  <div className="rp-list">
                    {educations.map((ed, idx) => (
                      <div className="rp-item" key={idx}>
                        <div className="bold">{ed.school}</div>
                        <div className="rp-body">{ed.program} • {ed.startDate} — {ed.endDate}</div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {skills.length > 0 && (
                <section className="rp-section">
                  <div className="rp-title">SKILLS</div>
                  <div className="rp-skills">
                    {skills.map((s, i) => <span key={i} className="rp-skill">{s}</span>)}
                  </div>
                </section>
              )}

              {projects.length > 0 && (
                <section className="rp-section">
                  <div className="rp-title">PROJECTS</div>
                  <div className="rp-list">
                    {projects.map((p, idx) => (
                      <div className="rp-item" key={idx}>
                        <div className="bold">{p.name}</div>
                        <div className="rp-body">{p.description}</div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>

          <div className="rh-preview-footer">
            <button className="rh-btn primary" onClick={handleGeneratePDF}>📄 Generate PDF</button>
          </div>
        </aside>
      </main>
    </div>
  );
}
