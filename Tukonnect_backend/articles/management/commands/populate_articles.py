from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from articles.models import Article
from datetime import timedelta
import random

User = get_user_model()


class Command(BaseCommand):
    help = 'Populate the database with sample articles'

    def handle(self, *args, **options):
        # Get or create users for articles
        users = User.objects.all()
        if not users.exists():
            self.stdout.write(
                self.style.WARNING('No users found. Please create users first.')
            )
            return

        # Sample articles data
        articles_data = [
            {
                'title': 'Building a Strong Professional Network in Tech',
                'content': '''In today's competitive technology landscape, building a strong professional network is more important than ever. Whether you're a student just starting out or an experienced professional looking to advance your career, networking can open doors to opportunities you never knew existed.

## Why Networking Matters

Professional networking isn't just about collecting business cards or LinkedIn connections. It's about building genuine relationships with people who share your interests, challenges, and goals. In the tech industry, where innovation happens rapidly and collaboration is key, having a strong network can:

- Provide access to job opportunities before they're publicly posted
- Connect you with mentors who can guide your career growth
- Give you insights into industry trends and best practices
- Create opportunities for collaboration on projects
- Help you stay updated with the latest technologies and methodologies

## How to Start Building Your Network

### 1. Attend Industry Events
Look for local meetups, conferences, and workshops in your area. These events are goldmines for meeting like-minded professionals. Don't just attend – actively participate in discussions and follow up with people you meet.

### 2. Leverage Online Platforms
Platforms like LinkedIn, GitHub, and industry-specific forums are excellent for building your online presence and connecting with professionals worldwide.

### 3. Join Professional Organizations
Many tech fields have professional organizations that offer networking opportunities, resources, and continuing education.

### 4. Be Genuine and Helpful
The best networking relationships are built on mutual benefit. Always look for ways to help others, whether it's sharing knowledge, making introductions, or offering your skills.

## Maintaining Your Network

Building a network is just the beginning. You need to maintain these relationships through regular communication, sharing valuable content, and being available when others need help.

Remember, networking is a long-term investment in your career. Start building your network today, and you'll see the benefits for years to come.''',
                'excerpt': 'Learn how to create meaningful connections in the technology industry and leverage them for career growth.',
                'category': 'networking',
                'tags': ['Networking', 'Career', 'Tech'],
                'read_time': 5,
                'is_featured': True
            },
            {
                'title': 'The Future of Remote Work: Lessons from 2024',
                'content': '''The landscape of work has fundamentally changed over the past few years, with remote work becoming not just a temporary solution, but a permanent fixture in many industries. As we reflect on the lessons learned in 2024, it's clear that remote work is here to stay, but it's also evolving.

## Key Trends from 2024

### Hybrid Work Models Dominate
Most companies have settled into hybrid work arrangements, offering employees the flexibility to work from home part of the week while maintaining some in-person collaboration. This model has proven to be the sweet spot for many organizations.

### Technology Integration
The tools and technologies that support remote work have become more sophisticated. From advanced video conferencing platforms to AI-powered collaboration tools, technology is making remote work more seamless and productive.

### Focus on Mental Health
Companies have recognized the importance of supporting employee mental health in remote work environments. This includes providing resources for work-life balance, mental health support, and creating virtual social connections.

## Challenges and Solutions

### Communication Gaps
One of the biggest challenges of remote work is maintaining clear communication. Companies are addressing this through:
- Regular check-ins and one-on-one meetings
- Clear documentation and project management tools
- Asynchronous communication practices
- Video-first communication when possible

### Building Company Culture
Maintaining company culture in a remote environment requires intentional effort. Successful companies are:
- Creating virtual team-building activities
- Establishing clear values and expectations
- Encouraging informal communication channels
- Recognizing and celebrating achievements virtually

## Looking Ahead

As we move forward, remote work will continue to evolve. We can expect to see:
- More sophisticated virtual reality meeting spaces
- Better integration of AI in remote work tools
- Continued focus on employee well-being
- New models of asynchronous collaboration

The future of work is flexible, technology-enabled, and human-centered. Companies that embrace these principles will be best positioned to attract and retain top talent in the years to come.''',
                'excerpt': 'Exploring the evolution of remote work practices and what we can expect in the coming years.',
                'category': 'career',
                'tags': ['Remote Work', 'Future', 'Workplace'],
                'read_time': 7,
                'is_featured': True
            },
            {
                'title': 'Mentorship: A Two-Way Street for Growth',
                'content': '''Mentorship is often thought of as a one-way relationship where an experienced professional guides a less experienced one. However, the most successful mentorship relationships are truly two-way streets, where both mentor and mentee learn and grow together.

## The Benefits of Being a Mentor

### Personal Growth
Mentoring others can help you:
- Develop leadership and communication skills
- Gain fresh perspectives on your own work
- Stay connected with emerging trends and technologies
- Build a legacy of knowledge sharing
- Enhance your own problem-solving abilities

### Professional Development
Mentoring can also advance your career by:
- Expanding your professional network
- Demonstrating leadership capabilities
- Building your reputation as a subject matter expert
- Creating opportunities for collaboration
- Opening doors to new career opportunities

## The Benefits of Having a Mentor

### Accelerated Learning
A good mentor can help you:
- Avoid common pitfalls and mistakes
- Learn industry best practices quickly
- Develop specific skills and competencies
- Navigate career transitions
- Build confidence in your abilities

### Expanded Network
Mentors often introduce mentees to their professional networks, opening doors to new opportunities and connections.

## Making Mentorship Work

### For Mentors
- Be patient and understanding
- Listen more than you talk
- Share both successes and failures
- Provide constructive feedback
- Be available and responsive

### For Mentees
- Come prepared to meetings
- Be open to feedback and criticism
- Take initiative in your own development
- Show appreciation for your mentor's time
- Be willing to give back when you can

## Building a Mentorship Culture

Organizations that foster mentorship cultures see benefits including:
- Improved employee retention
- Faster skill development
- Better knowledge transfer
- Stronger team cohesion
- Enhanced innovation

Whether you're looking to be a mentor or find one, remember that the best mentorship relationships are built on mutual respect, clear communication, and a genuine desire to help each other succeed.''',
                'excerpt': 'Why mentorship benefits both mentors and mentees, and how to make the most of these relationships.',
                'category': 'mentorship',
                'tags': ['Mentorship', 'Growth', 'Leadership'],
                'read_time': 4,
                'is_featured': True
            },
            {
                'title': 'Finding Your First Job: A Student\'s Guide',
                'content': '''Landing your first job after graduation can feel overwhelming, but with the right approach and preparation, you can successfully transition from student to professional. Here's a comprehensive guide to help you navigate the job search process.

## Before You Start Looking

### Self-Assessment
Before applying to jobs, take time to:
- Identify your skills, interests, and values
- Research industries and roles that align with your goals
- Understand your strengths and areas for development
- Set realistic expectations for your first role

### Build Your Professional Brand
- Create a strong LinkedIn profile
- Develop a professional resume and cover letter
- Build a portfolio showcasing your work
- Practice your elevator pitch
- Clean up your social media presence

## The Application Process

### Where to Look
- Company websites and career pages
- Job boards (LinkedIn, Indeed, Glassdoor)
- University career services
- Professional associations
- Networking events and career fairs
- Referrals from your network

### Application Strategy
- Tailor your resume and cover letter for each position
- Apply to multiple positions but focus on quality over quantity
- Follow up on applications appropriately
- Keep track of your applications and responses

## Interview Preparation

### Research
- Learn about the company, its culture, and recent news
- Understand the role and its requirements
- Prepare questions to ask the interviewer
- Practice common interview questions

### Practice
- Conduct mock interviews with friends or career services
- Prepare examples using the STAR method (Situation, Task, Action, Result)
- Practice explaining your experience and skills clearly
- Work on your body language and communication skills

## After the Interview

### Follow Up
- Send a thank-you email within 24 hours
- Reiterate your interest in the position
- Address any questions that came up during the interview
- Be patient while waiting for a response

### Handling Rejections
- Don't take rejections personally
- Ask for feedback when possible
- Learn from each experience
- Keep applying and improving

## Negotiating Your Offer

### Research
- Understand the market rate for your position
- Consider the total compensation package
- Research the company's benefits and culture

### Negotiation Tips
- Be professional and respectful
- Focus on value, not just salary
- Be prepared to compromise
- Get everything in writing

Remember, finding your first job is a process that takes time and effort. Stay persistent, keep learning, and don't be afraid to ask for help along the way.''',
                'excerpt': 'Practical tips and strategies for students entering the job market for the first time.',
                'category': 'jobs',
                'tags': ['Jobs', 'Students', 'Career'],
                'read_time': 6,
                'is_featured': False
            },
            {
                'title': 'The Art of Meaningful Conversations',
                'content': '''In our digital age, the art of meaningful conversation seems to be fading. Yet, the ability to engage in deep, authentic dialogue remains one of the most valuable skills for building relationships, advancing careers, and creating positive change.

## What Makes a Conversation Meaningful?

### Authenticity
Meaningful conversations require genuine interest and honesty. When we show up as our true selves and listen with an open heart, we create space for real connection.

### Active Listening
True listening goes beyond hearing words. It involves:
- Paying full attention to the speaker
- Asking thoughtful follow-up questions
- Reflecting back what you've heard
- Avoiding the urge to interrupt or formulate responses while listening

### Vulnerability
Sharing our thoughts, feelings, and experiences openly creates deeper connections. When we're willing to be vulnerable, we invite others to do the same.

## The Benefits of Meaningful Conversations

### Personal Growth
- Gain new perspectives and insights
- Develop empathy and understanding
- Build self-awareness
- Learn from others' experiences

### Professional Development
- Build stronger relationships with colleagues
- Improve communication skills
- Enhance leadership abilities
- Create opportunities for collaboration

### Social Connection
- Reduce feelings of isolation
- Build lasting friendships
- Create a sense of community
- Improve overall well-being

## How to Start Meaningful Conversations

### Ask Open-Ended Questions
Instead of yes/no questions, ask questions that invite deeper responses:
- "What's been the most challenging part of your experience?"
- "How did that make you feel?"
- "What would you do differently if you could?"

### Share Your Own Experiences
When appropriate, share your own relevant experiences to create connection and show understanding.

### Be Present
Put away distractions and give your full attention to the conversation.

### Practice Empathy
Try to understand the other person's perspective and feelings, even if you don't agree with their views.

## Creating Safe Spaces

For meaningful conversations to flourish, we need to create environments where people feel safe to share:
- Avoid judgment and criticism
- Respect different viewpoints
- Maintain confidentiality
- Show appreciation for sharing

## The Ripple Effect

Meaningful conversations don't just benefit the people directly involved. They create a ripple effect that can:
- Improve team dynamics
- Foster innovation
- Build stronger communities
- Create positive change

In a world where we're more connected than ever but often feel more isolated, the ability to have meaningful conversations is a superpower. Practice this art, and watch how it transforms your relationships and your life.''',
                'excerpt': 'How to engage in conversations that build genuine connections and lasting relationships.',
                'category': 'general',
                'tags': ['Communication', 'Relationships', 'Social'],
                'read_time': 3,
                'is_featured': False
            }
        ]

        # Create articles
        created_count = 0
        for article_data in articles_data:
            # Randomly assign an author
            author = random.choice(users)
            
            # Create the article
            article, created = Article.objects.get_or_create(
                title=article_data['title'],
                defaults={
                    'content': article_data['content'],
                    'excerpt': article_data['excerpt'],
                    'author': author,
                    'category': article_data['category'],
                    'tags': article_data['tags'],
                    'read_time': article_data['read_time'],
                    'is_featured': article_data['is_featured'],
                    'is_published': True,
                    'published_at': timezone.now() - timedelta(days=random.randint(1, 30))
                }
            )
            
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created article: {article.title}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'Article already exists: {article.title}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'Successfully created {created_count} new articles')
        )
