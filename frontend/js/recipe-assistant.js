(function () {
  const STORAGE_KEY = 'campusBites.recipeAssistant.chat';

  const RECIPE_LIBRARY = [
    {
      aliases: ['burger', 'chicken burger', 'beef burger', 'zinger burger'],
      title: 'Campus Chicken Burger',
      intro: 'Here is a simple burger recipe that is affordable, filling, and easy to make in a hostel or student kitchen.',
      ingredients: [
        '2 burger buns',
        '2 chicken patties or fillets',
        '1/2 teaspoon salt',
        '1/2 teaspoon black pepper',
        '1/2 teaspoon chili flakes',
        '2 lettuce leaves',
        '2 tomato slices',
        '2 onion rings',
        '2 tablespoons mayonnaise',
        '1 tablespoon ketchup',
        '1 tablespoon oil or butter'
      ],
      steps: [
        'Season the chicken patties with salt, pepper, and chili flakes.',
        'Heat a pan with a little oil and cook the patties for 4 to 5 minutes per side until fully done.',
        'Lightly toast the burger buns in the same pan for extra flavor.',
        'Spread mayonnaise and ketchup on the buns.',
        'Layer lettuce, chicken patty, tomato, and onion, then close the burger and serve hot.'
      ],
      tips: [
        'Add a cheese slice in the last minute for a creamier burger.',
        'Serve with fries and a cold drink for a cafe-style meal.'
      ],
      meta: 'Best when you want something quick, hearty, and beginner-friendly.'
    },
    {
      aliases: ['biryani', 'chicken biryani', 'rice biryani'],
      title: 'Student-Friendly Chicken Biryani',
      intro: 'This version keeps the flavor of biryani but trims the steps so it feels manageable for a beginner.',
      ingredients: [
        '2 cups basmati rice',
        '300 grams chicken pieces',
        '1 sliced onion',
        '1 chopped tomato',
        '1/2 cup yogurt',
        '1 tablespoon ginger garlic paste',
        '1 teaspoon biryani masala',
        '1/2 teaspoon turmeric',
        '1/2 teaspoon red chili powder',
        '3 tablespoons oil',
        'Fresh coriander and mint',
        'Salt to taste'
      ],
      steps: [
        'Wash the rice and soak it for 20 minutes, then boil it until about 80 percent cooked.',
        'Heat oil in a pot and fry the onion until golden.',
        'Add chicken, ginger garlic paste, tomato, yogurt, spices, and salt. Cook until the chicken is tender.',
        'Layer the partially cooked rice over the chicken mixture and top with coriander and mint.',
        'Cover the pot tightly and cook on low heat for 12 to 15 minutes, then gently mix and serve.'
      ],
      tips: [
        'A squeeze of lemon at the end makes the flavor brighter.',
        'If you want less spice, reduce the chili powder and use plain yogurt.'
      ],
      meta: 'Great for weekends or when you want a proper comfort meal.'
    },
    {
      aliases: ['pizza', 'mini pizza'],
      title: 'Easy Tawa Pizza',
      intro: 'No oven is needed for this recipe, so it works well in simple student kitchens.',
      ingredients: [
        '2 pizza bases or large bread slices',
        '1/2 cup pizza sauce',
        '1 cup shredded mozzarella',
        '1/2 cup cooked chicken or vegetables',
        '1/4 cup sliced capsicum',
        '1/4 cup sliced onion',
        '1 teaspoon oregano',
        '1 teaspoon chili flakes'
      ],
      steps: [
        'Spread pizza sauce on the base or bread.',
        'Add cheese, cooked chicken or vegetables, capsicum, and onion.',
        'Place the pizza on a covered pan over very low heat.',
        'Cook for 8 to 10 minutes until the base is crisp and the cheese melts.',
        'Sprinkle oregano and chili flakes on top before serving.'
      ],
      tips: [
        'Use a heavy pan and low heat so the base does not burn.',
        'You can swap pizza sauce with ketchup mixed with a pinch of chili flakes in a rush.'
      ],
      meta: 'Perfect for a late-night snack with very little prep.'
    },
    {
      aliases: ['sandwich', 'club sandwich', 'chicken sandwich'],
      title: 'Toasted Chicken Sandwich',
      intro: 'This is a solid everyday recipe for students who want something fast and not too heavy.',
      ingredients: [
        '4 bread slices',
        '1/2 cup shredded cooked chicken',
        '2 tablespoons mayonnaise',
        '1 tablespoon ketchup',
        'Cucumber slices',
        'Tomato slices',
        'Black pepper to taste',
        'Butter for toasting'
      ],
      steps: [
        'Mix the chicken with mayonnaise, ketchup, and black pepper.',
        'Spread the filling on two bread slices.',
        'Add cucumber and tomato slices, then cover with the remaining bread.',
        'Butter the outside lightly and toast on a pan until golden on both sides.',
        'Cut in halves and serve warm.'
      ],
      tips: [
        'Add a cheese slice if you want more richness.',
        'Use brown bread for a lighter version.'
      ],
      meta: 'A reliable quick meal between classes.'
    },
    {
      aliases: ['shawarma', 'chicken shawarma', 'wrap'],
      title: 'Simple Chicken Shawarma Wrap',
      intro: 'This recipe gives you the street-food flavor with easy home steps.',
      ingredients: [
        '2 parathas or tortillas',
        '1 cup cooked chicken strips',
        '1/2 teaspoon paprika',
        '1/2 teaspoon cumin powder',
        '2 tablespoons yogurt',
        '1 tablespoon mayonnaise',
        '1 tablespoon chili garlic sauce',
        'Cabbage or lettuce',
        'Cucumber slices'
      ],
      steps: [
        'Mix the chicken with paprika, cumin, and yogurt.',
        'Warm the chicken in a pan for 3 to 4 minutes.',
        'Spread mayonnaise and chili garlic sauce on the paratha or tortilla.',
        'Add chicken, cabbage, and cucumber.',
        'Roll tightly, toast lightly on the pan, and serve.'
      ],
      tips: [
        'Pickled onions give it a stronger shawarma taste.',
        'Toast the wrap seam-side down first so it stays closed.'
      ],
      meta: 'Good when you want something portable and satisfying.'
    },
    {
      aliases: ['fries', 'loaded fries', 'french fries'],
      title: 'Crispy Masala Fries',
      intro: 'This is an easy snack recipe with a little extra seasoning for better flavor.',
      ingredients: [
        '3 large potatoes',
        '1 teaspoon cornflour',
        '1/2 teaspoon salt',
        '1/2 teaspoon paprika',
        '1/2 teaspoon garlic powder',
        'Oil for frying or baking'
      ],
      steps: [
        'Peel the potatoes and cut them into thin fries.',
        'Soak them in cold water for 20 minutes, then dry them well.',
        'Toss with cornflour, salt, paprika, and garlic powder.',
        'Fry until golden and crisp, or bake at high heat until cooked through.',
        'Serve immediately with ketchup or garlic sauce.'
      ],
      tips: [
        'Dry potatoes properly before frying for better crispiness.',
        'Sprinkle chaat masala after cooking for a fun twist.'
      ],
      meta: 'Fast, cheap, and always a crowd-pleaser.'
    },
    {
      aliases: ['pasta', 'white sauce pasta', 'red sauce pasta', 'macaroni'],
      title: 'Creamy Student Pasta',
      intro: 'This recipe keeps pasta easy and forgiving, which makes it great for beginners.',
      ingredients: [
        '2 cups pasta',
        '1 tablespoon oil',
        '2 chopped garlic cloves',
        '1 cup milk or cream',
        '1/2 cup grated cheese',
        '1/2 cup mixed vegetables or cooked chicken',
        'Salt and black pepper to taste',
        '1 teaspoon chili flakes'
      ],
      steps: [
        'Boil the pasta according to the packet instructions and drain it.',
        'Heat oil in a pan and saute the garlic for 30 seconds.',
        'Add milk or cream, cheese, salt, pepper, and chili flakes.',
        'Stir in the vegetables or chicken and cook until the sauce thickens slightly.',
        'Add the pasta, mix well, and serve warm.'
      ],
      tips: [
        'Keep some pasta water to loosen the sauce if it gets too thick.',
        'For a red sauce version, replace the milk with tomato puree.'
      ],
      meta: 'A good pick when you want something comforting and easy to customize.'
    },
    {
      aliases: ['roll', 'chicken roll', 'paratha roll'],
      title: 'Spicy Chicken Roll',
      intro: 'This roll comes together quickly and works well as a snack or small meal.',
      ingredients: [
        '2 parathas',
        '1 cup cooked chicken strips',
        '1 onion, sliced',
        '1 tablespoon chili garlic sauce',
        '1 tablespoon mayonnaise',
        'Lettuce or cabbage',
        'Salt and pepper to taste'
      ],
      steps: [
        'Warm the parathas on a pan.',
        'Season the chicken with salt and pepper and heat it through.',
        'Spread mayonnaise and chili garlic sauce on each paratha.',
        'Add chicken, onion, and lettuce.',
        'Roll tightly, toast for 1 minute, and serve.'
      ],
      tips: [
        'A squeeze of lemon balances the spice nicely.',
        'Use leftover chicken to save time.'
      ],
      meta: 'A very practical option for a fast meal on busy days.'
    },
    {
      aliases: ['juice', 'fresh juice', 'orange juice', 'mango juice'],
      title: 'Fresh Blended Fruit Juice',
      intro: 'If you want something refreshing with almost no effort, this is the easiest option.',
      ingredients: [
        '2 cups chopped fruit of your choice',
        '1 cup cold water or milk',
        '1 to 2 teaspoons sugar or honey',
        'A few ice cubes'
      ],
      steps: [
        'Add the fruit, water or milk, sweetener, and ice to a blender.',
        'Blend until smooth.',
        'Taste and adjust sweetness if needed.',
        'Pour into a glass and serve immediately.'
      ],
      tips: [
        'Use chilled fruit for a thicker and colder drink.',
        'Add a few mint leaves for extra freshness.'
      ],
      meta: 'Best for a quick refresh between classes.'
    }
  ];

  const ASSISTANT_TEMPLATE = [
    '<div class="recipe-assistant recipe-assistant-root" id="recipeAssistant" hidden>',
    '  <div class="recipe-assistant-dock">',
    '    <span class="recipe-assistant-dock__label">Ask Recipe</span>',
    '    <button',
    '      type="button"',
    '      class="recipe-assistant-trigger"',
    '      id="recipeAssistantTrigger"',
    '      aria-label="Open AI Recipe Assistant"',
    '      aria-controls="recipeAssistantModal"',
    '      aria-expanded="false"',
    '    >',
    '      <i class="fas fa-robot"></i>',
    '    </button>',
    '  </div>',
    '',
    '  <div class="recipe-assistant-modal" id="recipeAssistantModal" role="dialog" aria-modal="true" aria-labelledby="recipeAssistantTitle">',
    '    <div class="recipe-assistant-modal__backdrop" data-close-recipe-assistant></div>',
    '    <div class="recipe-assistant-panel">',
    '      <div class="recipe-assistant-panel__header">',
    '        <div>',
    '          <p class="recipe-assistant-panel__eyebrow">Smart Cooking Help</p>',
    '          <h2 id="recipeAssistantTitle">AI Recipe Assistant</h2>',
    '        </div>',
    '        <button',
    '          type="button"',
    '          class="recipe-assistant-close"',
    '          id="recipeAssistantClose"',
    '          aria-label="Close AI Recipe Assistant"',
    '        >',
    '          <i class="fas fa-times"></i>',
    '        </button>',
    '      </div>',
    '',
    '      <div class="recipe-assistant-suggestions" id="recipeAssistantSuggestions">',
    '        <button type="button" class="recipe-assistant-chip" data-prompt="Suggest me something to eat">Suggest me something to eat</button>',
    '        <button type="button" class="recipe-assistant-chip" data-prompt="Quick recipes">Quick recipes</button>',
    '      </div>',
    '',
    '      <div class="recipe-assistant-messages" id="recipeAssistantMessages"></div>',
    '',
    '      <form class="recipe-assistant-form" id="recipeAssistantForm">',
    '        <label class="sr-only" for="recipeAssistantInput">Ask for a recipe</label>',
    '        <input',
    '          type="text"',
    '          id="recipeAssistantInput"',
    '          placeholder="Ask for Burger, Biryani, Pasta..."',
    '          autocomplete="off"',
    '        >',
    '        <button type="submit" class="recipe-assistant-send" id="recipeAssistantSend">',
    '          <i class="fas fa-paper-plane"></i>',
    '          <span>Send</span>',
    '        </button>',
    '      </form>',
    '    </div>',
    '  </div>',
    '</div>'
  ].join('\n');

  const escapeHtml = function (value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const normalizeText = function (value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const FOOD_QUERY_KEYWORDS = [
    'food',
    'recipe',
    'recipes',
    'cook',
    'cooking',
    'ingredient',
    'ingredients',
    'step',
    'steps',
    'make',
    'prepare',
    'meal',
    'dish',
    'snack',
    'drink',
    'juice',
    'breakfast',
    'lunch',
    'dinner',
    'eat',
    'menu',
    'bake',
    'fry',
    'boil',
    'grill'
  ];

  const resolveViewerRole = function () {
    if (typeof window.getCurrentUser !== 'function') {
      return 'guest';
    }

    const currentUser = window.getCurrentUser();
    return currentUser && currentUser.role ? currentUser.role : 'guest';
  };

  const shouldShowAssistant = function (role) {
    return role === 'customer' || role === 'guest';
  };

  const ensureAssistantShell = function () {
    const existingRoot = document.getElementById('recipeAssistant');
    if (existingRoot) {
      return existingRoot;
    }

    document.body.insertAdjacentHTML('beforeend', ASSISTANT_TEMPLATE);
    return document.getElementById('recipeAssistant');
  };

  const syncFloatingAlignment = function (root) {
    const cartButton = document.querySelector('.cart-floating-btn');
    root.classList.toggle('recipe-assistant-root--with-cart', Boolean(cartButton));
  };

  const loadStoredMessages = function () {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.filter(isPersistableMessage) : [];
    } catch (error) {
      return [];
    }
  };

  const isPersistableMessage = function (message) {
    return Boolean(message && message.sender && message.kind && message.kind !== 'typing');
  };

  const saveMessages = function (messages) {
    try {
      const persistable = messages.filter(isPersistableMessage).slice(-20);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch (error) {
      // Ignore storage issues so the assistant stays usable.
    }
  };

  const createWelcomeMessage = function () {
    return {
      sender: 'assistant',
      kind: 'text',
      text: 'Tell me a menu item and I will turn it into a simple, student-friendly recipe.\n\nTry Burger, Biryani, Pizza, Shawarma, Pasta, Fries, or Juice.'
    };
  };

  const collectVisibleMenuItems = function () {
    return Array.from(document.querySelectorAll('.food-card-content h3'))
      .map(function (heading) {
        return heading.textContent.trim();
      })
      .filter(Boolean);
  };

  const chooseSuggestionTarget = function (preferredKeywords) {
    const visibleItems = collectVisibleMenuItems();

    if (visibleItems.length === 0) {
      return preferredKeywords[0] || 'Burger';
    }

    const match = visibleItems.find(function (item) {
      const normalizedItem = normalizeText(item);
      return preferredKeywords.some(function (keyword) {
        return normalizedItem.includes(keyword);
      });
    });

    return match || visibleItems[0];
  };

  const isRecipeRelatedQuery = function (query) {
    const normalized = normalizeText(query);
    if (!normalized) {
      return false;
    }

    if (FOOD_QUERY_KEYWORDS.some(function (keyword) {
      return normalized.includes(keyword);
    })) {
      return true;
    }

    const libraryMatch = RECIPE_LIBRARY.some(function (entry) {
      return entry.aliases.some(function (alias) {
        return normalized.includes(alias);
      });
    });

    if (libraryMatch) {
      return true;
    }

    return collectVisibleMenuItems().some(function (item) {
      return normalized.includes(normalizeText(item));
    });
  };

  const buildGenericRecipe = function (foodName) {
    const normalized = normalizeText(foodName);
    const readableName = foodName
      .split(' ')
      .filter(Boolean)
      .map(function (part) {
        return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
      })
      .join(' ') || 'Homestyle Meal';

    if (normalized.includes('rice') || normalized.includes('biryani') || normalized.includes('pulao')) {
      return {
        title: readableName,
        intro: 'Here is a simple rice-based version that keeps the prep realistic for a student kitchen.',
        ingredients: [
          '2 cups rice',
          '1 cup protein or vegetables',
          '1 sliced onion',
          '1 chopped tomato',
          '1 tablespoon ginger garlic paste',
          '1 teaspoon mixed spices',
          '2 tablespoons oil',
          'Salt to taste'
        ],
        steps: [
          'Wash the rice and soak it for 15 to 20 minutes.',
          'Cook the onion, tomato, ginger garlic paste, spices, and protein or vegetables in a pot.',
          'Add the rice with the right amount of water and salt.',
          'Cover and cook on low heat until the rice is tender.',
          'Rest for 5 minutes, fluff gently, and serve.'
        ],
        tips: [
          'A spoon of yogurt on the side makes it more balanced.',
          'Fresh coriander helps a lot if the dish tastes flat.'
        ],
        meta: 'This template works well for many rice dishes.'
      };
    }

    if (normalized.includes('pasta') || normalized.includes('mac') || normalized.includes('noodle')) {
      return {
        title: readableName,
        intro: 'This version keeps the sauce easy so you can make it without much experience.',
        ingredients: [
          '2 cups pasta or noodles',
          '1 tablespoon oil',
          '2 chopped garlic cloves',
          '1 cup sauce base such as milk, cream, or tomato puree',
          '1/2 cup vegetables or cooked chicken',
          'Salt, black pepper, and chili flakes'
        ],
        steps: [
          'Boil the pasta or noodles until just cooked and drain it.',
          'Heat oil in a pan and saute the garlic.',
          'Add the sauce base and seasonings, then stir in the vegetables or chicken.',
          'Let the sauce simmer for 2 to 3 minutes.',
          'Mix in the pasta or noodles and serve hot.'
        ],
        tips: [
          'Reserve a little pasta water in case the sauce gets too thick.',
          'Cheese makes the final texture smoother.'
        ],
        meta: 'A flexible base recipe for most pasta-style dishes.'
      };
    }

    if (
      normalized.includes('burger') ||
      normalized.includes('sandwich') ||
      normalized.includes('shawarma') ||
      normalized.includes('wrap') ||
      normalized.includes('roll')
    ) {
      return {
        title: readableName,
        intro: 'This version follows a simple assembly style, so it is easy to make even if you are new to cooking.',
        ingredients: [
          'Bread, bun, paratha, or wrap base',
          '1 cup cooked chicken, beef, paneer, or vegetables',
          '1 tablespoon mayonnaise or yogurt sauce',
          '1 tablespoon ketchup or chili sauce',
          'Lettuce or cabbage',
          'Tomato or cucumber slices',
          'Salt and pepper to taste'
        ],
        steps: [
          'Warm the base lightly on a pan.',
          'Season and reheat the filling until hot.',
          'Spread your sauces on the base.',
          'Add the filling and fresh vegetables.',
          'Close, fold, or roll and serve immediately.'
        ],
        tips: [
          'Keep the sauces light so the bread does not get soggy.',
          'A quick toast at the end gives better texture.'
        ],
        meta: 'Great for sandwiches, burgers, rolls, and wraps.'
      };
    }

    if (normalized.includes('juice') || normalized.includes('drink') || normalized.includes('shake')) {
      return {
        title: readableName,
        intro: 'This is a simple blending recipe that works for most fruit-based drinks.',
        ingredients: [
          '2 cups fruit or flavor base',
          '1 cup cold water, milk, or yogurt',
          '1 to 2 teaspoons sugar or honey',
          'Ice cubes'
        ],
        steps: [
          'Add all ingredients to a blender.',
          'Blend until smooth.',
          'Taste and adjust sweetness.',
          'Pour into a chilled glass and serve.'
        ],
        tips: [
          'Frozen fruit gives a thicker texture.',
          'Mint or lemon makes many drinks taste fresher.'
        ],
        meta: 'Best for quick drinks and refreshing breaks.'
      };
    }

    return {
      title: readableName,
      intro: 'I do not have an exact menu match for this one, so here is a safe beginner-style version you can adapt easily.',
      ingredients: [
        '1 main ingredient for ' + readableName,
        '1 onion, chopped',
        '1 tomato, chopped',
        '1 tablespoon oil',
        '1 teaspoon mixed seasoning',
        'Salt and black pepper to taste',
        'Fresh garnish if available'
      ],
      steps: [
        'Prepare the main ingredient and chop the vegetables.',
        'Heat oil in a pan and cook the onion until soft.',
        'Add the main ingredient with tomato and seasoning.',
        'Cook until everything is well combined and fully done.',
        'Taste, adjust seasoning, and serve warm.'
      ],
      tips: [
        'Keep the heat medium so nothing burns while you learn the timing.',
        'Add a small splash of water if the mixture starts drying out too quickly.'
      ],
      meta: 'A flexible starting recipe you can shape to your taste.'
    };
  };

  const findRecipe = function (query) {
    const normalized = normalizeText(query);

    const exactMatch = RECIPE_LIBRARY.find(function (entry) {
      return entry.aliases.some(function (alias) {
        return normalized === alias || normalized.includes(alias);
      });
    });

    if (exactMatch) {
      return exactMatch;
    }

    return buildGenericRecipe(query);
  };

  const buildAssistantReply = function (query) {
    const normalized = normalizeText(query);

    if (!isRecipeRelatedQuery(normalized)) {
      return {
        sender: 'assistant',
        kind: 'text',
        text: 'Please ask me about food recipes only \uD83D\uDE0A'
      };
    }

    if (normalized === 'suggest me something to eat' || normalized.includes('suggest')) {
      const choice = chooseSuggestionTarget(['burger', 'biryani', 'shawarma', 'pizza', 'sandwich']);
      const recipe = findRecipe(choice);
      return Object.assign({}, recipe, {
        intro: 'You could go for ' + choice + '. Here is a simple recipe version to help you picture it before ordering.'
      });
    }

    if (normalized === 'quick recipes' || normalized.includes('quick')) {
      const quickChoice = chooseSuggestionTarget(['sandwich', 'fries', 'roll', 'juice', 'burger']);
      const recipe = findRecipe(quickChoice);
      return Object.assign({}, recipe, {
        intro: 'If you want something quick, ' + quickChoice + ' is a smart pick. Here is an easy version.'
      });
    }

    return findRecipe(query);
  };

  const renderTextParagraphs = function (text) {
    return String(text || '')
      .split(/\n{2,}/)
      .map(function (paragraph) {
        return '<p>' + escapeHtml(paragraph) + '</p>';
      })
      .join('');
  };

  const renderRecipeMessage = function (message) {
    const tipsMarkup = Array.isArray(message.tips) && message.tips.length
      ? (
        '<div class="recipe-assistant-recipe-section">' +
          '<h4>Cooking Tips</h4>' +
          '<ul>' + message.tips.map(function (tip) {
            return '<li>' + escapeHtml(tip) + '</li>';
          }).join('') + '</ul>' +
        '</div>'
      )
      : '';

    return (
      '<div class="recipe-assistant-recipe">' +
        '<div>' +
          '<p>' + escapeHtml(message.intro || '') + '</p>' +
          '<h3>' + escapeHtml(message.title || 'Recipe') + '</h3>' +
        '</div>' +
        '<div class="recipe-assistant-recipe-section">' +
          '<h4>Ingredients</h4>' +
          '<ul>' + (message.ingredients || []).map(function (ingredient) {
            return '<li>' + escapeHtml(ingredient) + '</li>';
          }).join('') + '</ul>' +
        '</div>' +
        '<div class="recipe-assistant-recipe-section">' +
          '<h4>Steps</h4>' +
          '<ol>' + (message.steps || []).map(function (step) {
            return '<li>' + escapeHtml(step) + '</li>';
          }).join('') + '</ol>' +
        '</div>' +
        tipsMarkup +
        (message.meta ? '<p class="recipe-assistant-meta">' + escapeHtml(message.meta) + '</p>' : '') +
      '</div>'
    );
  };

  const createMessageElement = function (message) {
    const wrapper = document.createElement('div');
    wrapper.className = 'recipe-assistant-message recipe-assistant-message--' + message.sender;

    const bubble = document.createElement('div');
    bubble.className = 'recipe-assistant-bubble';

    if (message.kind === 'typing') {
      bubble.innerHTML =
        '<div class="recipe-assistant-typing">' +
          '<span>AI is typing</span>' +
          '<span class="recipe-assistant-typing__dots"><span></span><span></span><span></span></span>' +
        '</div>';
    } else if (message.kind === 'recipe') {
      bubble.innerHTML = renderRecipeMessage(message);
    } else {
      bubble.innerHTML = renderTextParagraphs(message.text);
    }

    wrapper.appendChild(bubble);
    return wrapper;
  };

  const initRecipeAssistant = function () {
    const role = resolveViewerRole();
    if (!shouldShowAssistant(role)) {
      return;
    }

    const root = ensureAssistantShell();
    if (!root) {
      return;
    }

    syncFloatingAlignment(root);
    root.hidden = false;

    const trigger = document.getElementById('recipeAssistantTrigger');
    const modal = document.getElementById('recipeAssistantModal');
    const closeButton = document.getElementById('recipeAssistantClose');
    const messagesContainer = document.getElementById('recipeAssistantMessages');
    const form = document.getElementById('recipeAssistantForm');
    const input = document.getElementById('recipeAssistantInput');
    const sendButton = document.getElementById('recipeAssistantSend');
    const suggestionButtons = root.querySelectorAll('.recipe-assistant-chip');
    const backdrop = root.querySelector('[data-close-recipe-assistant]');

    const state = {
      isOpen: false,
      messages: loadStoredMessages()
    };

    if (state.messages.length === 0) {
      state.messages = [createWelcomeMessage()];
      saveMessages(state.messages);
    }

    const scrollToBottom = function () {
      window.requestAnimationFrame(function () {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      });
    };

    const renderMessages = function () {
      messagesContainer.innerHTML = '';
      state.messages.forEach(function (message) {
        messagesContainer.appendChild(createMessageElement(message));
      });
      scrollToBottom();
    };

    const setComposerDisabled = function (disabled) {
      input.disabled = disabled;
      sendButton.disabled = disabled;
    };

    const openModal = function () {
      state.isOpen = true;
      modal.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('recipe-assistant-open');
      window.setTimeout(function () {
        input.focus();
      }, 180);
      scrollToBottom();
    };

    const closeModal = function () {
      state.isOpen = false;
      modal.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('recipe-assistant-open');
    };

    const pushMessage = function (message) {
      state.messages.push(message);
      renderMessages();
      saveMessages(state.messages);
    };

    const replaceTypingWithReply = function (reply) {
      state.messages = state.messages.filter(function (message) {
        return message.kind !== 'typing';
      });
      state.messages.push(Object.assign({ sender: 'assistant', kind: 'recipe' }, reply));
      renderMessages();
      saveMessages(state.messages);
      setComposerDisabled(false);
      input.focus();
    };

    const handlePrompt = function (promptText) {
      const trimmedPrompt = String(promptText || '').trim();
      if (!trimmedPrompt) {
        return;
      }

      pushMessage({
        sender: 'user',
        kind: 'text',
        text: trimmedPrompt
      });

      input.value = '';
      setComposerDisabled(true);

      state.messages.push({
        sender: 'assistant',
        kind: 'typing'
      });
      renderMessages();

      const typingDelay = Math.min(1400, Math.max(700, trimmedPrompt.length * 28));

      window.setTimeout(function () {
        const reply = buildAssistantReply(trimmedPrompt);
        replaceTypingWithReply(reply);
      }, typingDelay);
    };

    trigger.addEventListener('click', function () {
      if (state.isOpen) {
        closeModal();
      } else {
        openModal();
      }
    });

    closeButton.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && state.isOpen) {
        closeModal();
      }
    });

    window.addEventListener('resize', function () {
      syncFloatingAlignment(root);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      handlePrompt(input.value);
    });

    suggestionButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const prompt = button.getAttribute('data-prompt') || button.textContent || '';
        if (!state.isOpen) {
          openModal();
        }
        handlePrompt(prompt);
      });
    });

    renderMessages();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRecipeAssistant);
  } else {
    initRecipeAssistant();
  }
})();
