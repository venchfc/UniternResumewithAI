"use client";

import React, { useState, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Download, Sparkles, Trash2 } from "lucide-react";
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

export default function ResumeHelperModern() {
  const [activeTab, setActiveTab] = useState("personal");
  const previewRef = useRef<HTMLDivElement>(null);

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
  const [projDraft, setProjDraft] = useState<Project>({
    name: "",
    description: "",
  });
  const [projects, setProjects] = useState<Project[]>([]);

  // AI Generator
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Validation helpers
  const canAddExperience = useMemo(
    () => expDraft.company && expDraft.position,
    [expDraft.company, expDraft.position]
  );

  const canAddEducation = useMemo(
    () => eduDraft.school && eduDraft.program,
    [eduDraft.school, eduDraft.program]
  );

  const canAddSkill = useMemo(() => skillDraft.trim().length > 0, [skillDraft]);
  const canAddProject = useMemo(() => !!projDraft.name.trim(), [projDraft]);

  // AI Generation
  const generateAIResume = async () => {
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt }),
      });

      if (!response.ok) throw new Error("Failed to generate resume");

      const resumeData = await response.json();

      // Update form fields with AI-generated data
      if (resumeData.fullName) setFullName(resumeData.fullName);
      if (resumeData.email) setEmail(resumeData.email);
      if (resumeData.phone) setPhone(resumeData.phone);
      if (resumeData.location) setLocation(resumeData.location);
      if (resumeData.summary) setSummary(resumeData.summary);
      if (resumeData.experiences) setExperiences(resumeData.experiences);
      if (resumeData.educations) setEducations(resumeData.educations);
      if (resumeData.skills) setSkills(resumeData.skills);
      if (resumeData.projects) setProjects(resumeData.projects);
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to generate resume. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Add functions
  const addExperience = () => {
    if (canAddExperience) {
      setExperiences([...experiences, expDraft]);
      setExpDraft({ company: "", position: "", startDate: "", endDate: "", description: "" });
    }
  };

  const addEducation = () => {
    if (canAddEducation) {
      setEducations([...educations, eduDraft]);
      setEduDraft({ school: "", program: "", startDate: "", endDate: "" });
    }
  };

  const addSkill = () => {
    if (canAddSkill) {
      setSkills([...skills, skillDraft]);
      setSkillDraft("");
    }
  };

  const addProject = () => {
    if (canAddProject) {
      setProjects([...projects, projDraft]);
      setProjDraft({ name: "", description: "" });
    }
  };

  // Remove functions
  const removeExperience = (index: number) => {
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  const removeEducation = (index: number) => {
    setEducations(educations.filter((_, i) => i !== index));
  };

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const removeProject = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  // PDF Generation (same as before)
  const handleGeneratePDF = async () => {
    // Create a new PDF with 8.5" x 14" long bond paper dimensions
    const pdf = new jsPDF({ 
      unit: "pt", 
      format: [612, 1008], // 8.5" x 14" in points (72 points per inch)
      orientation: "portrait" 
    });

    const pageWidth = pdf.internal.pageSize.getWidth(); // 612 pt
    
    // Set margins for long bond paper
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
    
    // Header - Name and Contact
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
          // Job Title and Company
          pdf.setFontSize(11);
          pdf.setFont('times', 'bold');
          const jobTitle = `${exp.position || ''}${exp.company ? ` - ${exp.company}` : ''}`;
          pdf.text(jobTitle, leftMargin, currentY);
          
          // Dates on the right
          if (exp.startDate || exp.endDate) {
            const dateText = `${exp.startDate || ''} - ${exp.endDate || ''}`;
            const dateWidth = pdf.getTextWidth(dateText);
            pdf.text(dateText, pageWidth - rightMargin - dateWidth, currentY);
          }
          currentY += 15;
          
          // Description
          if (exp.description) {
            currentY = addText(exp.description, leftMargin + 20, currentY, { fontSize: 10 });
            currentY += 10;
          }
        }
      });
      currentY += 10;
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
          pdf.setFontSize(11);
          pdf.setFont('times', 'bold');
          const eduTitle = `${edu.school || ''}${edu.program ? ` - ${edu.program}` : ''}`;
          pdf.text(eduTitle, leftMargin, currentY);
          
          // Dates on the right
          if (edu.startDate || edu.endDate) {
            const dateText = `${edu.startDate || ''} - ${edu.endDate || ''}`;
            const dateWidth = pdf.getTextWidth(dateText);
            pdf.text(dateText, pageWidth - rightMargin - dateWidth, currentY);
          }
          currentY += 20;
        }
      });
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-6 w-6 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">AI Resume Builder</h1>
            </div>
            <Button onClick={handleGeneratePDF} size="lg" className="bg-blue-600 hover:bg-blue-700">
              <Download className="mr-2 h-4 w-4" />
              Generate PDF
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Build Your Resume</CardTitle>
                <CardDescription>
                  Fill in your information or use AI to generate your resume automatically
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
                    <TabsTrigger value="personal">Personal</TabsTrigger>
                    <TabsTrigger value="experience">Experience</TabsTrigger>
                    <TabsTrigger value="education">Education</TabsTrigger>
                    <TabsTrigger value="skills">Skills</TabsTrigger>
                    <TabsTrigger value="projects">Projects</TabsTrigger>
                    <TabsTrigger value="ai">
                      <Sparkles className="h-4 w-4 mr-1" />
                      AI
                    </TabsTrigger>
                  </TabsList>

                  {/* Personal Tab */}
                  <TabsContent value="personal" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="john@example.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                      <div>
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="New York, NY"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="summary">Professional Summary</Label>
                      <Textarea
                        id="summary"
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        placeholder="Brief professional summary..."
                        className="min-h-[100px]"
                      />
                    </div>
                  </TabsContent>

                  {/* Experience Tab */}
                  <TabsContent value="experience" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="company">Company</Label>
                        <Input
                          id="company"
                          value={expDraft.company}
                          onChange={(e) => setExpDraft({...expDraft, company: e.target.value})}
                          placeholder="Company name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="position">Position</Label>
                        <Input
                          id="position"
                          value={expDraft.position}
                          onChange={(e) => setExpDraft({...expDraft, position: e.target.value})}
                          placeholder="Job title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="startDate">Start Date</Label>
                        <Input
                          id="startDate"
                          value={expDraft.startDate}
                          onChange={(e) => setExpDraft({...expDraft, startDate: e.target.value})}
                          placeholder="Jan 2020"
                        />
                      </div>
                      <div>
                        <Label htmlFor="endDate">End Date</Label>
                        <Input
                          id="endDate"
                          value={expDraft.endDate}
                          onChange={(e) => setExpDraft({...expDraft, endDate: e.target.value})}
                          placeholder="Present"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={expDraft.description}
                        onChange={(e) => setExpDraft({...expDraft, description: e.target.value})}
                        placeholder="Job responsibilities and achievements..."
                      />
                    </div>
                    <Button 
                      onClick={addExperience} 
                      disabled={!canAddExperience}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Experience
                    </Button>

                    {/* Experience List */}
                    {experiences.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Added Experiences:</h4>
                        {experiences.map((exp, index) => (
                          <Card key={index} className="p-3">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-medium">{exp.position} at {exp.company}</p>
                                <p className="text-sm text-muted-foreground">{exp.startDate} - {exp.endDate}</p>
                                {exp.description && (
                                  <p className="text-sm mt-1">{exp.description.substring(0, 100)}...</p>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeExperience(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  {/* AI Generator Tab */}
                  <TabsContent value="ai" className="space-y-4">
                    <div>
                      <Label htmlFor="aiPrompt">Tell AI About Yourself</Label>
                      <Textarea
                        id="aiPrompt"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="Hi, I'm John Doe, a software engineer with 3 years of experience at Google. I graduated from MIT with a Computer Science degree in 2020. My skills include React, Node.js, Python, and AWS. I've worked on several projects including..."
                        className="min-h-[150px]"
                      />
                    </div>
                    <Button
                      onClick={generateAIResume}
                      disabled={isGenerating || !aiPrompt.trim()}
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                      size="lg"
                    >
                      {isGenerating ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Generate with AI
                        </>
                      )}
                    </Button>
                  </TabsContent>

                  {/* Education Tab */}
                  <TabsContent value="education" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="school">School</Label>
                        <Input
                          id="school"
                          value={eduDraft.school}
                          onChange={(e) => setEduDraft({...eduDraft, school: e.target.value})}
                          placeholder="University name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="program">Program</Label>
                        <Input
                          id="program"
                          value={eduDraft.program}
                          onChange={(e) => setEduDraft({...eduDraft, program: e.target.value})}
                          placeholder="Degree / Program"
                        />
                      </div>
                      <div>
                        <Label htmlFor="eduStartDate">Start Date</Label>
                        <Input
                          id="eduStartDate"
                          value={eduDraft.startDate}
                          onChange={(e) => setEduDraft({...eduDraft, startDate: e.target.value})}
                          placeholder="2016"
                        />
                      </div>
                      <div>
                        <Label htmlFor="eduEndDate">End Date</Label>
                        <Input
                          id="eduEndDate"
                          value={eduDraft.endDate}
                          onChange={(e) => setEduDraft({...eduDraft, endDate: e.target.value})}
                          placeholder="2020"
                        />
                      </div>
                    </div>
                    <Button 
                      onClick={addEducation} 
                      disabled={!canAddEducation}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Education
                    </Button>

                    {/* Education List */}
                    {educations.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Added Education:</h4>
                        {educations.map((edu, index) => (
                          <Card key={index} className="p-3">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-medium">{edu.program} at {edu.school}</p>
                                <p className="text-sm text-muted-foreground">{edu.startDate} - {edu.endDate}</p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeEducation(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  {/* Skills Tab */}
                  <TabsContent value="skills" className="space-y-4">
                    <div>
                      <Label htmlFor="skill">Add Skill</Label>
                      <div className="flex gap-2">
                        <Input
                          id="skill"
                          value={skillDraft}
                          onChange={(e) => setSkillDraft(e.target.value)}
                          placeholder="e.g., React, Python, Project Management"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && canAddSkill) {
                              e.preventDefault();
                              addSkill();
                            }
                          }}
                        />
                        <Button 
                          onClick={addSkill} 
                          disabled={!canAddSkill}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Skills List */}
                    {skills.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Added Skills:</h4>
                        <div className="flex flex-wrap gap-2">
                          {skills.map((skill, index) => (
                            <div key={index} className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                              <span>{skill}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="ml-2 h-4 w-4 p-0 hover:bg-blue-200"
                                onClick={() => removeSkill(index)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  {/* Projects Tab */}
                  <TabsContent value="projects" className="space-y-4">
                    <div>
                      <Label htmlFor="projectName">Project Name</Label>
                      <Input
                        id="projectName"
                        value={projDraft.name}
                        onChange={(e) => setProjDraft({...projDraft, name: e.target.value})}
                        placeholder="Project name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="projectDescription">Project Description</Label>
                      <Textarea
                        id="projectDescription"
                        value={projDraft.description}
                        onChange={(e) => setProjDraft({...projDraft, description: e.target.value})}
                        placeholder="Brief description of the project..."
                      />
                    </div>
                    <Button 
                      onClick={addProject} 
                      disabled={!canAddProject}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Project
                    </Button>

                    {/* Projects List */}
                    {projects.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Added Projects:</h4>
                        {projects.map((project, index) => (
                          <Card key={index} className="p-3">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-medium">{project.name}</p>
                                {project.description && (
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {project.description.substring(0, 100)}...
                                  </p>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeProject(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Preview */}
          <div className="lg:sticky lg:top-4">
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div ref={previewRef} className="bg-white p-8 shadow-sm border rounded-lg">
                  <div className="resume-paper">
                    {/* Header */}
                    <div className="text-center mb-6">
                      <h1 className="text-2xl font-bold text-gray-900">{fullName || "Your Name"}</h1>
                      <div className="text-sm text-gray-600 mt-1">
                        {[email, phone, location].filter(Boolean).join(" • ")}
                      </div>
                    </div>

                    {/* Summary */}
                    {summary && (
                      <div className="mb-6">
                        <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-1 mb-3">
                          SUMMARY
                        </h2>
                        <p className="text-sm text-gray-700">{summary}</p>
                      </div>
                    )}

                    {/* Experience */}
                    {experiences.length > 0 && (
                      <div className="mb-6">
                        <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-1 mb-3">
                          EXPERIENCE
                        </h2>
                        {experiences.map((exp, index) => (
                          <div key={index} className="mb-4">
                            <div className="flex justify-between items-baseline">
                              <h3 className="font-medium text-gray-900">
                                {exp.position} - {exp.company}
                              </h3>
                              <span className="text-xs text-gray-600">
                                {exp.startDate} - {exp.endDate}
                              </span>
                            </div>
                            {exp.description && (
                              <p className="text-sm text-gray-700 mt-1">{exp.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Education */}
                    {educations.length > 0 && (
                      <div className="mb-6">
                        <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-1 mb-3">
                          EDUCATION
                        </h2>
                        {educations.map((edu, index) => (
                          <div key={index} className="mb-4">
                            <div className="flex justify-between items-baseline">
                              <h3 className="font-medium text-gray-900">
                                {edu.school} - {edu.program}
                              </h3>
                              <span className="text-xs text-gray-600">
                                {edu.startDate} - {edu.endDate}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Skills */}
                    {skills.length > 0 && (
                      <div className="mb-6">
                        <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-1 mb-3">
                          SKILLS
                        </h2>
                        <div className="space-y-1">
                          {skills.map((skill, index) => (
                            <div key={index} className="flex items-center text-sm text-gray-700">
                              <span className="mr-2">•</span>
                              {skill}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Projects */}
                    {projects.length > 0 && (
                      <div className="mb-6">
                        <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-1 mb-3">
                          PROJECTS
                        </h2>
                        {projects.map((project, index) => (
                          <div key={index} className="mb-3">
                            <h3 className="font-medium text-gray-900">{project.name}</h3>
                            {project.description && (
                              <p className="text-sm text-gray-700 mt-1">{project.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
