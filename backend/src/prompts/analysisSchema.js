import { SchemaType } from '@google/generative-ai';

/**
 * Structured JSON schema passed to Google Gemini `responseSchema` for
 * deterministic, parseable requirement intelligence output.
 */
export const FULL_ANALYSIS_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    projectTitle: {
      type: SchemaType.STRING,
      description: 'Concise, professional project title inferred from the client request.',
    },
    domain: {
      type: SchemaType.STRING,
      description: 'Project domain, e.g., E-Commerce, Healthcare, FinTech, Education, SaaS, Internal Tool.',
    },
    executiveSummary: {
      type: SchemaType.STRING,
      description: '2-3 sentence objective summary stating what the client requested and the main clarity gaps.',
    },
    requirements: {
      type: SchemaType.ARRAY,
      description: 'Every extracted requirement, constraint, ambiguity, contradiction, or missing critical decision.',
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING, description: 'Sequential ID such as REQ-01, REQ-02.' },
          title: { type: SchemaType.STRING, description: 'Short descriptive title (3-8 words).' },
          description: { type: SchemaType.STRING, description: 'Clear statement of the requirement or missing decision.' },
          category: {
            type: SchemaType.STRING,
            enum: [
              'functional',
              'non_functional',
              'constraint',
              'business_goal',
              'timeline',
              'scope',
              'integration',
              'security',
              'design',
              'contradiction',
              'other',
            ],
          },
          classification: {
            type: SchemaType.STRING,
            enum: ['confirmed', 'unclear', 'missing'],
            description:
              'confirmed = explicitly and unambiguously requested; unclear = mentioned but vague, subjective, or contradictory; missing = essential project decision not mentioned at all.',
          },
          evidenceType: {
            type: SchemaType.STRING,
            enum: ['direct_evidence', 'ai_inference', 'missing_evidence'],
          },
          sourcePhrase: {
            type: SchemaType.STRING,
            nullable: true,
            description:
              'EXACT verbatim substring copied character-for-character from the original client request. MUST be null when classification is "missing" or when no verbatim phrase exists.',
          },
          interpretation: {
            type: SchemaType.STRING,
            description: 'Explanation of how the phrase (or its absence) led to this requirement and classification.',
          },
          ambiguityReason: {
            type: SchemaType.STRING,
            nullable: true,
            description: 'Specific reason why this requirement is unclear, contradictory, or missing. Null if fully confirmed.',
          },
          needsHumanReview: {
            type: SchemaType.BOOLEAN,
            description: 'True when subjective wording, contradictions, feasibility tension, or inference requires human sign-off.',
          },
          humanReviewReason: {
            type: SchemaType.STRING,
            nullable: true,
          },
        },
        required: [
          'id',
          'title',
          'description',
          'category',
          'classification',
          'evidenceType',
          'interpretation',
          'needsHumanReview',
        ],
      },
    },
    contradictions: {
      type: SchemaType.ARRAY,
      description: 'Any conflicting requirements or unrealistic scope-vs-timeline tensions found in the request.',
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
          severity: { type: SchemaType.STRING, enum: ['critical', 'high', 'medium'] },
          relatedRequirementIds: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
          resolutionSuggestion: { type: SchemaType.STRING },
        },
        required: ['title', 'description', 'severity', 'relatedRequirementIds', 'resolutionSuggestion'],
      },
    },
    dependencies: {
      type: SchemaType.ARRAY,
      description: 'Dependency and impact intelligence for unresolved (unclear or missing) decisions.',
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING, description: 'Sequential ID such as DEP-01.' },
          sourceDecisionId: {
            type: SchemaType.STRING,
            description: 'ID of the unclear or missing requirement (REQ-xx) driving this dependency.',
          },
          decisionTitle: { type: SchemaType.STRING },
          decisionStatus: { type: SchemaType.STRING, enum: ['missing', 'unclear'] },
          blocksProgress: {
            type: SchemaType.BOOLEAN,
            description: 'True if engineering cannot safely proceed on core architecture without clarifying this.',
          },
          impactLevel: { type: SchemaType.STRING, enum: ['critical', 'high', 'medium', 'low'] },
          clarifyFirst: { type: SchemaType.STRING, description: 'Concrete first question/decision to resolve.' },
          rationale: { type: SchemaType.STRING, description: 'Why this unresolved decision creates downstream dependencies.' },
          factVsPotentialNote: {
            type: SchemaType.STRING,
            description: 'Explicitly distinguish what the client actually confirmed vs what is a potential downstream impact.',
          },
          dependentComponents: {
            type: SchemaType.ARRAY,
            items: {
              type: SchemaType.OBJECT,
              properties: {
                component: { type: SchemaType.STRING, description: 'Specific affected module/workstream.' },
                area: {
                  type: SchemaType.STRING,
                  enum: ['architecture', 'backend', 'frontend', 'security', 'integrations', 'data', 'testing', 'timeline', 'design', 'operations'],
                },
                whyAffected: { type: SchemaType.STRING },
                potentialImpact: { type: SchemaType.STRING },
                severity: { type: SchemaType.STRING, enum: ['high', 'medium', 'low'] },
                factBasis: {
                  type: SchemaType.STRING,
                  enum: ['potential_impact', 'confirmed_fact'],
                },
                estimateRisk: { type: SchemaType.STRING },
              },
              required: ['component', 'area', 'whyAffected', 'potentialImpact', 'severity', 'factBasis'],
            },
          },
        },
        required: [
          'id',
          'sourceDecisionId',
          'decisionTitle',
          'decisionStatus',
          'blocksProgress',
          'impactLevel',
          'clarifyFirst',
          'rationale',
          'factVsPotentialNote',
          'dependentComponents',
        ],
      },
    },
    clarificationQuestions: {
      type: SchemaType.ARRAY,
      description: 'Targeted client clarification questions with 1-5 ordinal factor ratings (backend computes final score).',
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING, description: 'Sequential ID such as Q-01.' },
          question: { type: SchemaType.STRING },
          relatedRequirementIds: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
          relatedDecisionTitle: { type: SchemaType.STRING },
          whyItMatters: { type: SchemaType.STRING },
          consequenceIfUnanswered: { type: SchemaType.STRING },
          suggestedOptions: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
            description: '2-4 concrete example answers the client can choose from.',
          },
          factors: {
            type: SchemaType.OBJECT,
            properties: {
              scopeImpact: {
                type: SchemaType.OBJECT,
                properties: {
                  rating: { type: SchemaType.INTEGER, description: 'Integer 1 (minimal) to 5 (major scope shift).' },
                  reason: { type: SchemaType.STRING },
                },
                required: ['rating', 'reason'],
              },
              technicalDependencies: {
                type: SchemaType.OBJECT,
                properties: {
                  rating: { type: SchemaType.INTEGER, description: 'Integer 1 (isolated) to 5 (blocks 4+ components).' },
                  reason: { type: SchemaType.STRING },
                },
                required: ['rating', 'reason'],
              },
              implementationImportance: {
                type: SchemaType.OBJECT,
                properties: {
                  rating: { type: SchemaType.INTEGER, description: 'Integer 1 (late polish) to 5 (day-one foundational).' },
                  reason: { type: SchemaType.STRING },
                },
                required: ['rating', 'reason'],
              },
              assumptionRisk: {
                type: SchemaType.OBJECT,
                properties: {
                  rating: { type: SchemaType.INTEGER, description: 'Integer 1 (easy to change) to 5 (expensive rework/compliance).' },
                  reason: { type: SchemaType.STRING },
                },
                required: ['rating', 'reason'],
              },
            },
            required: ['scopeImpact', 'technicalDependencies', 'implementationImportance', 'assumptionRisk'],
          },
        },
        required: [
          'id',
          'question',
          'relatedRequirementIds',
          'relatedDecisionTitle',
          'whyItMatters',
          'consequenceIfUnanswered',
          'suggestedOptions',
          'factors',
        ],
      },
    },
    brief: {
      type: SchemaType.OBJECT,
      properties: {
        overview: { type: SchemaType.STRING },
        businessObjective: { type: SchemaType.STRING },
        businessObjectiveSource: {
          type: SchemaType.STRING,
          enum: ['client_confirmed', 'ai_inferred'],
        },
        functionalRequirements: {
          type: SchemaType.ARRAY,
          items: {
            type: SchemaType.OBJECT,
            properties: {
              text: { type: SchemaType.STRING },
              source: { type: SchemaType.STRING, enum: ['client_confirmed', 'ai_proposed', 'needs_clarification'] },
              reqId: { type: SchemaType.STRING, nullable: true },
            },
            required: ['text', 'source'],
          },
        },
        nonFunctionalRequirements: {
          type: SchemaType.ARRAY,
          items: {
            type: SchemaType.OBJECT,
            properties: {
              text: { type: SchemaType.STRING },
              source: { type: SchemaType.STRING, enum: ['client_confirmed', 'ai_proposed', 'needs_clarification'] },
              reqId: { type: SchemaType.STRING, nullable: true },
            },
            required: ['text', 'source'],
          },
        },
        constraints: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
        },
        statedTimeline: { type: SchemaType.STRING, nullable: true },
        timelineAssessment: { type: SchemaType.STRING },
        risks: {
          type: SchemaType.ARRAY,
          items: {
            type: SchemaType.OBJECT,
            properties: {
              title: { type: SchemaType.STRING },
              description: { type: SchemaType.STRING },
              severity: { type: SchemaType.STRING, enum: ['high', 'medium', 'low'] },
              mitigation: { type: SchemaType.STRING },
            },
            required: ['title', 'description', 'severity', 'mitigation'],
          },
        },
        deliverables: {
          type: SchemaType.ARRAY,
          items: {
            type: SchemaType.OBJECT,
            properties: {
              text: { type: SchemaType.STRING },
              source: { type: SchemaType.STRING, enum: ['client_confirmed', 'ai_proposed'] },
            },
            required: ['text', 'source'],
          },
        },
        acceptanceCriteria: {
          type: SchemaType.ARRAY,
          items: {
            type: SchemaType.OBJECT,
            properties: {
              text: { type: SchemaType.STRING },
              source: { type: SchemaType.STRING, enum: ['client_supplied', 'ai_proposed'] },
            },
            required: ['text', 'source'],
          },
        },
      },
      required: [
        'overview',
        'businessObjective',
        'businessObjectiveSource',
        'functionalRequirements',
        'nonFunctionalRequirements',
        'constraints',
        'timelineAssessment',
        'risks',
        'deliverables',
        'acceptanceCriteria',
      ],
    },
  },
  required: [
    'projectTitle',
    'domain',
    'executiveSummary',
    'requirements',
    'contradictions',
    'dependencies',
    'clarificationQuestions',
    'brief',
  ],
};

export const SECTION_REGENERATION_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    section: { type: SchemaType.STRING },
    textContent: { type: SchemaType.STRING, nullable: true },
    listItems: {
      type: SchemaType.ARRAY,
      nullable: true,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          text: { type: SchemaType.STRING },
          source: { type: SchemaType.STRING, nullable: true },
          title: { type: SchemaType.STRING, nullable: true },
          description: { type: SchemaType.STRING, nullable: true },
          severity: { type: SchemaType.STRING, nullable: true },
          mitigation: { type: SchemaType.STRING, nullable: true },
        },
      },
    },
    rationale: { type: SchemaType.STRING },
  },
  required: ['section', 'rationale'],
};
