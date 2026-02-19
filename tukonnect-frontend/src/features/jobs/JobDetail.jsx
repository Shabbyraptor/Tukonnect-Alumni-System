import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchJob, 
  applyForJob,
  // toggleSaveJob - commented out because backend endpoint doesn't exist yet
  clearCurrentJob 
} from '../../store/slices/jobsSlice';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applicationData, setApplicationData] = useState({
    cover_letter: '',
    resume: null,
    portfolio_url: '',
    additional_info: ''
  });

  const { currentJob, isLoading, error, success } = useSelector((state) => state.jobs);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    console.log('JobDetail - id from useParams:', id);
    console.log('JobDetail - Current URL:', window.location.href);
    console.log('JobDetail - Current pathname:', window.location.pathname);
    if (id) {
      dispatch(fetchJob(id));
    } else {
      console.error('JobDetail - No job ID found in URL parameters');
      console.error('JobDetail - This usually means the URL is not in the format /jobs/:id');
    }
    
    return () => {
      dispatch(clearCurrentJob());
    };
  }, [dispatch, id]);

  const handleApply = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Please login to apply for jobs');
      return;
    }

    if (!applicationData.cover_letter.trim()) {
      alert('Please provide a cover letter');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('cover_letter', applicationData.cover_letter);
      formData.append('portfolio_url', applicationData.portfolio_url);
      formData.append('additional_info', applicationData.additional_info);
      
      if (applicationData.resume) {
        formData.append('resume', applicationData.resume);
      }

      await dispatch(applyForJob({ 
        jobId: currentJob.id, 
        applicationData: formData 
      })).unwrap();
      
      setShowApplyModal(false);
      setApplicationData({
        cover_letter: '',
        resume: null,
        portfolio_url: '',
        additional_info: ''
      });
    } catch (error) {
      console.error('Apply failed:', error);
    }
  };

  const handleSaveJob = async () => {
    if (!isAuthenticated) {
      alert('Please login to save jobs');
      return;
    }

    // Note: Save job functionality is not available yet - backend endpoint doesn't exist
    alert('Save job functionality is not available yet');
    console.log('Save job functionality not implemented - backend endpoint missing');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getJobTypeColor = (type) => {
    switch (type) {
      case 'full_time': return 'bg-blue-100 text-blue-800';
      case 'part_time': return 'bg-green-100 text-green-800';
      case 'contract': return 'bg-yellow-100 text-yellow-800';
      case 'internship': return 'bg-purple-100 text-purple-800';
      case 'freelance': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getExperienceColor = (level) => {
    switch (level) {
      case 'entry': return 'bg-green-100 text-green-800';
      case 'mid': return 'bg-yellow-100 text-yellow-800';
      case 'senior': return 'bg-blue-100 text-blue-800';
      case 'executive': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
              <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
              <div className="h-32 bg-gray-200 rounded mb-6"></div>
              <div className="h-12 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !currentJob) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Job not found</h3>
            <p className="text-gray-600 mb-4">
              The job you're looking for doesn't exist or has been removed.
            </p>
            <Link to="/jobs" className="btn-primary">
              Back to Jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Jobs
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              {/* Job Header */}
              <div className="flex items-start space-x-4 mb-6">
                {currentJob.company_logo ? (
                  <img
                    src={currentJob.company_logo}
                    alt={currentJob.company_name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                )}
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {currentJob.title}
                  </h1>
                  <p className="text-xl text-gray-600 mb-2">{currentJob.company_name}</p>
                  <div className="flex items-center space-x-4 text-gray-500">
                    <span>{currentJob.location}</span>
                    <span>•</span>
                    <span>Posted {formatDate(currentJob.posted_date)}</span>
                  </div>
                </div>
              </div>

              {/* Job Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getJobTypeColor(currentJob.job_type)}`}>
                  {currentJob.job_type_display || currentJob.job_type}
                </span>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getExperienceColor(currentJob.experience_level)}`}>
                  {currentJob.experience_level_display || currentJob.experience_level}
                </span>
                {currentJob.category && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                    {currentJob.category_display || currentJob.category}
                  </span>
                )}
                {currentJob.salary_range && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    {currentJob.salary_range}
                  </span>
                )}
              </div>

              {/* Job Description */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Description</h3>
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {currentJob.description}
                  </p>
                </div>
              </div>

              {/* Requirements */}
              {currentJob.requirements && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
                  <div className="prose max-w-none">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {currentJob.requirements}
                    </p>
                  </div>
                </div>
              )}

              {/* Benefits */}
              {currentJob.benefits && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Benefits</h3>
                  <div className="prose max-w-none">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {currentJob.benefits}
                    </p>
                  </div>
                </div>
              )}

              {/* Application Status */}
              {currentJob.is_applied && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-6">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <p className="text-blue-800 font-medium">You have already applied for this job</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Apply Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Apply for this job</h3>
              
              {currentJob.is_applied ? (
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-gray-600 mb-4">You have already applied for this position</p>
                  <Link to="/my-applications" className="btn-secondary">
                    View Application
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={() => setShowApplyModal(true)}
                    className="btn-primary w-full"
                  >
                    Apply Now
                  </button>
                  <button
                    onClick={handleSaveJob}
                    className={`w-full py-2 px-4 rounded-lg border transition-colors ${
                      currentJob.is_saved 
                        ? 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100' 
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {currentJob.is_saved ? 'Remove from Saved' : 'Save Job'}
                  </button>
                </div>
              )}
            </div>

            {/* Job Info */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-600">Company</p>
                  <p className="text-sm text-gray-900">{currentJob.company_name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Location</p>
                  <p className="text-sm text-gray-900">{currentJob.location}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Job Type</p>
                  <p className="text-sm text-gray-900">{currentJob.job_type_display || currentJob.job_type}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Experience Level</p>
                  <p className="text-sm text-gray-900">{currentJob.experience_level_display || currentJob.experience_level}</p>
                </div>
                {currentJob.salary_range && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Salary</p>
                    <p className="text-sm text-gray-900">{currentJob.salary_range}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-gray-600">Posted</p>
                  <p className="text-sm text-gray-900">{formatDate(currentJob.posted_date)}</p>
                </div>
                {currentJob.application_deadline && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Application Deadline</p>
                    <p className="text-sm text-gray-900">{formatDate(currentJob.application_deadline)}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Apply Modal */}
        {showApplyModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Apply for {currentJob.title}
              </h3>
              
              <form onSubmit={handleApply} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cover Letter *
                  </label>
                  <textarea
                    value={applicationData.cover_letter}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, cover_letter: e.target.value }))}
                    className="input-field"
                    rows={6}
                    placeholder="Write your cover letter here..."
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Resume
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setApplicationData(prev => ({ ...prev, resume: e.target.files[0] }))}
                    className="input-field"
                  />
                  <p className="text-xs text-gray-500 mt-1">PDF, DOC, or DOCX files only</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Portfolio URL
                  </label>
                  <input
                    type="url"
                    value={applicationData.portfolio_url}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, portfolio_url: e.target.value }))}
                    className="input-field"
                    placeholder="https://yourportfolio.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Information
                  </label>
                  <textarea
                    value={applicationData.additional_info}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, additional_info: e.target.value }))}
                    className="input-field"
                    rows={3}
                    placeholder="Any additional information you'd like to share..."
                  />
                </div>
                
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Submit Application
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetail;
