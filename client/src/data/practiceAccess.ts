export type PracticeIntroduction = {
  name: string;
  definition: string;
  teaser: string;
};

// Public orientation only. Tools, prompts, lists, and source texts live in the
// authenticated pages, not in this metadata or a blurred public preview.
export const moduleIntroductions = {
  state: {
    name: "State",
    definition: "Your emotional and energetic presence — the dimension of how you show up.",
    teaser: "A private place to return to steadiness, at your own pace.",
  },
  story: {
    name: "Story",
    definition: "The narrative you carry — the dimension of meaning and identity.",
    teaser: "Make room for a story that feels more like you.",
  },
  standards: {
    name: "Standards",
    definition: "The commitments you keep — the dimension of integrity and character.",
    teaser: "Build a rhythm you can return to, without starting over.",
  },
  strategy: {
    name: "Strategy",
    definition: "The direction you move — the dimension of vision and execution.",
    teaser: "Find a clearer direction for the life you are building.",
  },
  stewardship: {
    name: "Stewardship",
    definition: "The life you tend — the dimension of resources, relationships, and legacy.",
    teaser: "Give the life you are tending a little more care.",
  },
} satisfies Record<string, PracticeIntroduction>;

export const privatePracticeIntroduction: PracticeIntroduction = {
  name: "Your private practice",
  definition: "A space to return to yourself.",
  teaser: "Sign in to continue where you meant to begin.",
};
