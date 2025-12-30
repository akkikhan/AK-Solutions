'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Award,
  FileText,
  Download,
  Sparkles,
  Zap,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store/auth-store';

const templates = [
  { id: 'modern', name: 'Modern', description: 'Clean and professional' },
  { id: 'classic', name: 'Classic', description: 'Traditional format' },
  { id: 'creative', name: 'Creative', description: 'For design roles' },
  { id: 'executive', name: 'Executive', description: 'Senior positions' },
];

export default function ResumeCreationPage() {
  const { user, updateCredits } = useAuthStore();
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    location: '',
    summary: '',
    experience: [] as any[],
    education: [] as any[],
    skills: [] as string[],
  });

  const handleGenerate = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    setIsGenerating(false);
    updateCredits(-3);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-green-600/20">
            <Briefcase className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Resume Creation</h1>
            <p className="text-sm text-slate-400">AI-powered resume and CV creation</p>
          </div>
        </div>
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
          3 credits per resume
        </Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form */}
        <Card variant="glass" className="lg:col-span-2">
          <div className="space-y-6">
            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Personal Information</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Full Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} leftIcon={<User className="w-5 h-5" />} />
                <Input label="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} leftIcon={<Mail className="w-5 h-5" />} />
                <Input label="Phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} leftIcon={<Phone className="w-5 h-5" />} />
                <Input label="Location" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} leftIcon={<MapPin className="w-5 h-5" />} />
              </div>
            </div>

            {/* Professional Summary */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Professional Summary</label>
              <textarea
                value={formData.summary}
                onChange={(e) => setFormData({...formData, summary: e.target.value})}
                placeholder="Brief summary of your professional background..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-green-500 resize-none"
              />
            </div>

            {/* Experience */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Experience</h3>
                <Button variant="secondary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                  Add Experience
                </Button>
              </div>
              <div className="space-y-3">
                {formData.experience.length === 0 ? (
                  <div className="p-6 border-2 border-dashed border-slate-700 rounded-xl text-center">
                    <Briefcase className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-slate-400">No experience added yet</p>
                  </div>
                ) : (
                  formData.experience.map((exp, index) => (
                    <Card key={index} variant="bordered" className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-white font-medium">{exp.title}</p>
                          <p className="text-sm text-slate-400">{exp.company}</p>
                        </div>
                        <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {/* Education */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Education</h3>
                <Button variant="secondary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                  Add Education
                </Button>
              </div>
              <div className="space-y-3">
                {formData.education.length === 0 ? (
                  <div className="p-6 border-2 border-dashed border-slate-700 rounded-xl text-center">
                    <GraduationCap className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-slate-400">No education added yet</p>
                  </div>
                ) : (
                  formData.education.map((edu, index) => (
                    <Card key={index} variant="bordered" className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-white font-medium">{edu.degree}</p>
                          <p className="text-sm text-slate-400">{edu.school}</p>
                        </div>
                        <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Skills</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {formData.skills.map((skill, index) => (
                  <Badge key={index} variant="default" className="flex items-center gap-1">
                    {skill}
                    <button onClick={() => setFormData({...formData, skills: formData.skills.filter((_, i) => i !== index)})}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <Input
                placeholder="Add a skill and press Enter"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value) {
                    setFormData({...formData, skills: [...formData.skills, e.currentTarget.value]});
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>

            <Button
              variant="primary"
              fullWidth
              onClick={handleGenerate}
              isLoading={isGenerating}
              leftIcon={!isGenerating && <Sparkles className="w-5 h-5" />}
              className="bg-green-600 hover:bg-green-500"
            >
              {isGenerating ? 'Generating Resume...' : 'Generate Resume'}
            </Button>
          </div>
        </Card>

        {/* Preview & Templates */}
        <div className="space-y-6">
          {/* Template Selection */}
          <Card variant="glass">
            <h3 className="text-lg font-semibold text-white mb-4">Templates</h3>
            <div className="grid grid-cols-2 gap-3">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                  className={`
                    p-4 rounded-xl text-center transition-all border
                    ${selectedTemplate === template.id
                      ? 'bg-green-600/20 border-green-500'
                      : 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
                    }
                  `}
                >
                  <FileText className={`w-8 h-8 mx-auto mb-2 ${
                    selectedTemplate === template.id ? 'text-green-400' : 'text-slate-400'
                  }`} />
                  <p className="text-sm font-medium text-white">{template.name}</p>
                  <p className="text-xs text-slate-500">{template.description}</p>
                </button>
              ))}
            </div>
          </Card>

          {/* Preview */}
          <Card variant="gradient">
            <h3 className="text-lg font-semibold text-white mb-4">Preview</h3>
            <div className="aspect-[8.5/11] bg-white rounded-lg p-6 overflow-auto">
              {isGenerating ? (
                <div className="h-full flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
                </div>
              ) : (
                <div className="text-black">
                  <h2 className="text-2xl font-bold mb-2">{formData.name || 'Your Name'}</h2>
                  <p className="text-sm text-gray-600 mb-4">{formData.email} • {formData.phone}</p>
                  {formData.summary && (
                    <div className="mb-4">
                      <h3 className="font-semibold mb-1">Summary</h3>
                      <p className="text-sm">{formData.summary}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="mt-4">
              <Button variant="primary" fullWidth leftIcon={<Download className="w-4 h-4" />}>
                Download PDF
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

