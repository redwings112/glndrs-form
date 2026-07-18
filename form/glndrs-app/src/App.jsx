import React, { useState, useEffect } from 'react';
import emailjs from '@emailjs/browser';
import './Form.css';

const STORAGE_KEY = 'glndrs_application_form';
const HISTORY_KEY = 'glndrs_submission_history';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [history, setHistory] = useState([]);
  
  // 1. Initialize form state from localStorage if a draft exists
  const [formData, setFormData] = useState(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    return savedData ? JSON.parse(savedData) : {
      fullName: '', email: '', phone: '', portfolioUrl: '', githubUrl: '',
      role: '', experienceLevel: '', technicalStack: '',
      smartContractExperience: '', videoPortfolioUrl: '', socialHandlesManaged: '', whyJoin: ''
    };
  });

  // Load history log on mount
  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    setHistory(savedHistory);
  }, []);

  // 2. Automatically sync form inputs to localStorage on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  }, [formData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 3));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  // 3. Handle Form Submission with Network Diagnostics
  const handleSubmit = (e) => {
    e.preventDefault();
    const timestamp = new Date().toISOString();

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    console.log("--- EmailJS Payload Dispatch Configuration ---");
    console.log("Service ID Status:", serviceId ? "✅ Loaded" : "❌ Missing");
    console.log("Template ID Status:", templateId ? "✅ Loaded" : "❌ Missing");
    console.log("Public Key Status:", publicKey ? "✅ Loaded" : "❌ Missing");

    const templateParams = {
      to_name: 'GLNDRS Team',
      from_name: formData.fullName,
      applicant_email: formData.email,
      applicant_phone: formData.phone,
      selected_role: formData.role,
      experience_level: formData.experienceLevel,
      tech_stack: formData.technicalStack || 'N/A',
      github_link: formData.githubUrl || 'N/A',
      portfolio_link: formData.portfolioUrl || 'N/A',
      smart_contract_exp: formData.smartContractExperience || 'N/A',
      video_portfolio: formData.videoPortfolioUrl || 'N/A',
      social_handles: formData.socialHandlesManaged || 'N/A',
      cover_letter: formData.whyJoin,
      submitted_at: new Date(timestamp).toLocaleString()
    };

    emailjs.send(serviceId, templateId, templateParams, publicKey)
      .then((response) => {
        console.log('Email sent successfully!', response.status, response.text);
        alert('Application emailed to the GLNDRS team successfully!');
        finalizeSubmission(timestamp);
      })
      .catch((err) => {
        console.error('EmailJS Server Error Details:', err);
        alert('Could not complete email dispatch. Storing application data records locally instead.');
        finalizeSubmission(timestamp);
      });
  };

  // Fixed: Spreads the complete form state object to capture all data inputs
  const finalizeSubmission = (timestamp) => {
    const existingHistory = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    
    const newSubmission = {
      ...formData,
      submittedAt: timestamp
    };
    
    existingHistory.push(newSubmission);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(existingHistory));
    setHistory(existingHistory);

    localStorage.removeItem(STORAGE_KEY);
    setFormData({
      fullName: '', email: '', phone: '', portfolioUrl: '', githubUrl: '',
      role: '', experienceLevel: '', technicalStack: '',
      smartContractExperience: '', videoPortfolioUrl: '', socialHandlesManaged: '', whyJoin: ''
    });
    setCurrentStep(1);
  };

  // Instant local browser JSON compiler download
  const downloadJsonLocally = () => {
    const data = localStorage.getItem(HISTORY_KEY);
    if (!data) {
      alert("No application history records available to export.");
      return;
    }

    try {
      const cleanData = JSON.parse(data);
      const jsonString = JSON.stringify(cleanData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = 'submissions_history.json';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failure:", error);
      alert("Failed to compile history data file.");
    }
  };

  // Direct Node server pipeline terminal backup bridge
  const sendDataToTerminal = async () => {
    const data = localStorage.getItem(HISTORY_KEY);
    if (!data) {
      alert("No history records available to dump.");
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/dump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(JSON.parse(data))
      });
      if (response.ok) {
        alert("✅ Data successfully exported directly to submissions_history.json inside your terminal workspace!");
      }
    } catch (error) {
      console.error(error);
      alert("❌ Connection failed. Make sure 'node dump.js' server is running in your terminal window first!");
    }
  };

  const clearHistoryLog = () => {
    if (window.confirm("Are you sure you want to clear your local submission database entries?")) {
      localStorage.removeItem(HISTORY_KEY);
      setHistory([]);
    }
  };

  return (
    <div className="font-sans max-w-2xl mx-auto my-10 p-4">
      
      {/* Upper Panel Area */}
      <div className="p-8 bg-white rounded-xl shadow-lg border border-gray-100 mb-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">GLNDRS Protocol</h2>
          <p className="text-gray-500 mt-2">Join the team building the future of multi-chain utility & digital assets</p>
        </div>

        {/* Multi-Step Flow Progress Bar */}
        <div className="mb-8 flex justify-between items-center relative">
          {/* Fixed: Replaced top-1/2 utility with compilation-safe standard CSS hook */}
          <div className="absolute left-0 progress-line-center w-full h-0.5 bg-gray-200 -z-10 transform"></div>
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-all ${
                currentStep >= step 
                  ? 'bg-purple-600 border-purple-600 text-white shadow' 
                  : 'bg-white border-gray-300 text-gray-400'
              }`}
            >
              {step}
            </div>
          ))}
        </div>

        {/* Input Handling Shell */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* STEP 1: Personal Details */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Personal Details</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text" name="fullName" required
                  value={formData.fullName} onChange={handleInputChange}
                  placeholder="John Doe"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email" name="email" required
                    value={formData.email} onChange={handleInputChange}
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel" name="phone" required
                    value={formData.phone} onChange={handleInputChange}
                    placeholder="+234..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Portfolio or Website Link</label>
                <input
                  type="url" name="portfolioUrl"
                  value={formData.portfolioUrl} onChange={handleInputChange}
                  placeholder="https://mywork.dev"
                />
              </div>
            </div>
          )}

          {/* STEP 2: Position Matrix & Level Details */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Select Your Track</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">What position are you applying for?</label>
                <select name="role" required value={formData.role} onChange={handleInputChange}>
                  <option value="">-- Choose a Role --</option>
                  <option value="frontend">Frontend Developer</option>
                  <option value="backend">Backend Developer (NestJS / Systems)</option>
                  <option value="web3">Web3 / Smart Contract Developer</option>
                  <option value="ai-video">AI Video Story Creator</option>
                  <option value="social-media">Social Media Moderator</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {['Junior', 'Intermediate', 'Senior'].map((level) => (
                    <button
                      key={level} type="button"
                      onClick={() => setFormData(prev => ({ ...prev, experienceLevel: level.toLowerCase() }))}
                      className={`py-3 px-4 rounded-lg border font-medium text-sm transition-all text-center ${
                        formData.experienceLevel === level.toLowerCase()
                          ? 'border-purple-600 bg-purple-50 text-purple-700 ring-1'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Context-Aware Dynamic Input Modules */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Role Requirements</h3>

              {(formData.role === 'frontend' || formData.role === 'backend' || formData.role === 'web3') && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">GitHub Profile Link</label>
                    <input
                      type="url" name="githubUrl" required
                      value={formData.githubUrl} onChange={handleInputChange}
                      placeholder="https://github.com/username"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Core Technical Stack / Frameworks Used</label>
                    <input
                      type="text" name="technicalStack" required
                      value={formData.technicalStack} onChange={handleInputChange}
                      placeholder="e.g., React, NestJS, Tailwind, TypeScript"
                    />
                  </div>
                </>
              )}

              {formData.role === 'web3' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Briefly detail your multi-chain or staking contract experience</label>
                  <textarea
                    name="smartContractExperience" rows="3" required
                    value={formData.smartContractExperience} onChange={handleInputChange}
                    placeholder="Describe your history working with EVM layers, Solidity, or multi-chain frameworks..."
                  />
                </div>
              )}

              {formData.role === 'ai-video' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Link to AI Video / Animation Portfolio Showcase</label>
                  <input
                    type="url" name="videoPortfolioUrl" required
                    value={formData.videoPortfolioUrl} onChange={handleInputChange}
                    placeholder="https://youtube.com/... or Google Drive Link"
                  />
                </div>
              )}

              {formData.role === 'social-media' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Links to Communities or Profiles You've Managed</label>
                  <input
                    type="text" name="socialHandlesManaged" required
                    value={formData.socialHandlesManaged} onChange={handleInputChange}
                    placeholder="e.g., Discord servers, X handles, Telegram groups"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Why do you want to contribute to GLNDRS?</label>
                <textarea
                  name="whyJoin" rows="4" required
                  value={formData.whyJoin} onChange={handleInputChange}
                  placeholder="Tell us what excites you about the project..."
                />
              </div>
            </div>
          )}

          {/* Action Navigation Controls Footing */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-100 mt-8">
            {currentStep > 1 ? (
              <button
                type="button" onClick={prevStep}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
              >
                Back
              </button>
            ) : (
              <div></div>
            )}

            {currentStep < 3 ? (
              <button
                type="button" onClick={nextStep}
                disabled={currentStep === 2 && !formData.role}
                className={`px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 transition shadow ${
                  currentStep === 2 && !formData.role ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                Next Step
              </button>
            ) : (
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition shadow"
              >
                Submit Application
              </button>
            )}
          </div>
        </form>
      </div>

      {/* --- Visual Local Dashboard Tracking Section --- */}
      <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">Local Submission Records</h3>
          <div className="space-x-4">
            
            {/* Added: Clean action controllers block */}
            <button 
              type="button"
              onClick={downloadJsonLocally}
              className="text-xs text-emerald-600 hover:text-emerald-800 font-bold"
            >
              Download JSON
            </button>
            
            <button 
              type="button"
              onClick={sendDataToTerminal}
              className="text-xs text-purple-600 hover:text-purple-800 font-bold"
            >
              Dump to Terminal
            </button>
            
            {history.length > 0 && (
              <button 
                type="button"
                onClick={clearHistoryLog}
                className="text-xs text-red-500 hover:text-red-700 font-semibold"
              >
                Clear Records
              </button>
            )}
          </div>
        </div>

        {history.length === 0 ? (
          <blockquote>
            <p className="text-sm text-gray-500 italic">No submissions indexed on this system platform yet.</p>
          </blockquote>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 bg-white rounded-lg overflow-hidden border border-gray-100 shadow-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase">Applicant</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase">Track</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-700">
                {history.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{item.fullName}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 text-xs font-semibold rounded bg-purple-100 text-purple-800">{item.role}</span></td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{new Date(item.submittedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

export default App;
