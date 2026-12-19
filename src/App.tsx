
import { useEffect, useState, type FormEvent } from 'react'
import {
  ChefHat, Home, Sparkles, Users, Search, Heart, User, Mic,
  ArrowRight, Clock, Utensils, WandSparkles, Headphones, Video,
  Camera, Code2, Mail, Menu, X, LoaderCircle, AlertCircle,
  Trash2, RefreshCw, Plus, BookOpen, SlidersHorizontal, Copy,
  Check, Lightbulb, LogOut,
} from 'lucide-react'
import RecipeDetails, { type RecipeDetailsData } from './RecipeDetails'
import AIKitchenTools from './AIKitchenTools'
import AuthModal from './AuthModal'

type AuthUser = {
  id: string
  name: string
  email: string
}

type SavedRecipe = {
  id: number
  recipe_name: string
  ingredients: string
  recipe: string
  prep_time: number
  created_at: string
}

type Recipe = {
  name: string
  image: string
  time: string
  servings: string
  tag: string
  ingredients: string[]
  instructions: string
}

type ParsedRecipe = {
  name: string
  description: string
  time: string
  ingredients: string[]
  steps: string[]
  tip: string
  hasStructure: boolean
}

const API_URL = 'https://festive-food-ai.onrender.com'
const TOKEN_KEY = 'festive_token'

const recipes: Recipe[] = [
  {
    name: 'Christmas Plum Cake',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700',
    time: '45 mins',
    servings: '6 servings',
    tag: 'Cakes & Desserts',
    ingredients: ['flour', 'sugar', 'butter', 'raisins'],
    instructions: `1. Soak raisins and dried fruits in juice.
2. Mix flour, sugar, butter and baking powder.
3. Add the soaked fruits and mix well.
4. Pour into a greased cake tin.
5. Bake at 180°C until a toothpick comes out clean.
6. Cool before serving.`,
  },
  {
    name: 'Gingerbread Cookies',
    image: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=700',
    time: '30 mins',
    servings: '12 cookies',
    tag: 'Cookies & Snacks',
    ingredients: ['flour', 'sugar', 'ginger', 'butter'],
    instructions: `1. Mix flour, ginger, cinnamon and baking powder.
2. Add butter and sugar.
3. Add a little milk and form a dough.
4. Roll out and cut into shapes.
5. Bake at 180°C for 10–12 minutes.
6. Cool and decorate.`,
  },
  {
    name: 'Hot Chocolate',
    image: 'https://images.unsplash.com/photo-1542990253-0b8be4c7e1a6?w=700',
    time: '10 mins',
    servings: '2 servings',
    tag: 'Drinks',
    ingredients: ['milk', 'cocoa', 'sugar', 'chocolate'],
    instructions: `1. Heat milk in a saucepan.
2. Add cocoa powder and sugar.
3. Add chopped chocolate.
4. Stir until completely melted.
5. Pour into cups.
6. Top with marshmallows and serve warm.`,
  },
  {
    name: 'Christmas Veg Pulao',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700',
    time: '35 mins',
    servings: '4 servings',
    tag: 'Main Course',
    ingredients: ['rice', 'carrot', 'peas', 'spices'],
    instructions: `1. Wash and soak rice.
2. Heat ghee and add whole spices.
3. Add chopped vegetables and sauté.
4. Add rice, salt and water.
5. Cover and cook until rice is soft.
6. Garnish with coriander.`,
  },
  {
    name: 'Chocolate Yule Log',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700',
    time: '50 mins',
    servings: '8 servings',
    tag: 'Cakes & Desserts',
    ingredients: ['chocolate', 'flour', 'eggs', 'cream'],
    instructions: `1. Prepare a chocolate sponge batter.
2. Spread it on a lined baking tray.
3. Bake until the sponge is springy.
4. Roll gently in a clean towel while warm.
5. Fill with whipped cream and roll again.
6. Cover with chocolate frosting and decorate.`,
  },
  {
    name: 'Snowball Cookies',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=700',
    time: '25 mins',
    servings: '15 cookies',
    tag: 'Cookies & Snacks',
    ingredients: ['flour', 'butter', 'sugar', 'nuts'],
    instructions: `1. Cream butter and sugar.
2. Mix in flour and chopped nuts.
3. Shape into small balls.
4. Place on a baking tray.
5. Bake at 170°C until lightly golden.
6. Roll in powdered sugar after cooling slightly.`,
  },
  {
    name: 'Peppermint Mocha',
    image: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=700',
    time: '10 mins',
    servings: '2 servings',
    tag: 'Drinks',
    ingredients: ['coffee', 'milk', 'chocolate', 'peppermint'],
    instructions: `1. Brew strong coffee.
2. Heat milk with chocolate.
3. Add a small amount of peppermint extract.
4. Mix with the coffee.
5. Pour into mugs.
6. Top with whipped cream if desired.`,
  },
  {
    name: 'Vegetable Soup',
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=700',
    time: '25 mins',
    servings: '4 servings',
    tag: 'Healthy Meals',
    ingredients: ['carrot', 'beans', 'peas', 'onion'],
    instructions: `1. Chop all vegetables.
2. Heat oil in a pot and sauté onion.
3. Add the vegetables and stir.
4. Add water or vegetable stock.
5. Simmer until vegetables are tender.
6. Season with salt and pepper.`,
  },
  {
    name: 'Cinnamon Rolls',
    image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=700',
    time: '40 mins',
    servings: '8 rolls',
    tag: 'Cakes & Desserts',
    ingredients: ['flour', 'milk', 'cinnamon', 'sugar'],
    instructions: `1. Prepare a soft dough using flour, milk and yeast.
2. Let the dough rise until doubled.
3. Roll it into a rectangle.
4. Spread butter, cinnamon and sugar.
5. Roll, slice and arrange in a tray.
6. Bake until golden.`,
  },
  {
    name: 'Fruit Custard',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=700',
    time: '20 mins',
    servings: '4 servings',
    tag: 'Cakes & Desserts',
    ingredients: ['milk', 'custard powder', 'sugar', 'fruits'],
    instructions: `1. Mix custard powder with a little cold milk.
2. Heat the remaining milk with sugar.
3. Add the custard mixture while stirring.
4. Cook until thick.
5. Cool completely.
6. Add chopped fruits and refrigerate.`,
  },
  {
    name: 'Masala Milk',
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700',
    time: '10 mins',
    servings: '2 servings',
    tag: 'Drinks',
    ingredients: ['milk', 'almonds', 'cardamom', 'saffron'],
    instructions: `1. Heat milk in a saucepan.
2. Add crushed almonds and pistachios.
3. Add cardamom and saffron.
4. Simmer gently for a few minutes.
5. Add sugar to taste.
6. Serve warm.`,
  },
  {
    name: 'Paneer Tikka',
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=700',
    time: '25 mins',
    servings: '3 servings',
    tag: 'Healthy Meals',
    ingredients: ['paneer', 'yogurt', 'capsicum', 'spices'],
    instructions: `1. Mix yogurt with spices and salt.
2. Add paneer and chopped capsicum.
3. Coat everything with the marinade.
4. Rest for 15 minutes.
5. Grill or pan-fry until golden.
6. Serve with mint chutney.`,
  },
  {
    name: 'Mushroom Fried Rice',
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=700',
    time: '25 mins',
    servings: '3 servings',
    tag: 'Main Course',
    ingredients: ['rice', 'mushroom', 'soy sauce', 'spring onion'],
    instructions: `1. Cook rice and allow it to cool.
2. Slice mushrooms and spring onions.
3. Heat oil in a wok.
4. Sauté mushrooms until tender.
5. Add rice and soy sauce.
6. Toss well and garnish with spring onion.`,
  },
  {
    name: 'Christmas Brownies',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700',
    time: '35 mins',
    servings: '9 pieces',
    tag: 'Cakes & Desserts',
    ingredients: ['chocolate', 'butter', 'flour', 'sugar'],
    instructions: `1. Melt chocolate and butter together.
2. Mix in sugar.
3. Add eggs and flour.
4. Stir until just combined.
5. Pour into a lined baking tray.
6. Bake at 180°C and cool before slicing.`,
  },
  {
    name: 'Cheesy Garlic Bread',
    image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=700',
    time: '15 mins',
    servings: '4 servings',
    tag: 'Cookies & Snacks',
    ingredients: ['bread', 'garlic', 'butter', 'cheese'],
    instructions: `1. Mix softened butter with minced garlic.
2. Spread the mixture over bread slices.
3. Add grated cheese.
4. Place on a baking tray.
5. Bake until the cheese melts and bread turns golden.
6. Serve hot.`,
  },
  {
    name: 'Cranberry Mocktail',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?w=700',
    time: '5 mins',
    servings: '2 servings',
    tag: 'Drinks',
    ingredients: ['cranberry juice', 'lemon', 'soda', 'mint'],
    instructions: `1. Add cranberry juice to a glass.
2. Squeeze in fresh lemon juice.
3. Add ice cubes.
4. Top with chilled soda.
5. Stir gently.
6. Garnish with mint and lemon.`,
  },
  {
    name: 'Chickpea Salad',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700',
    time: '15 mins',
    servings: '2 servings',
    tag: 'Healthy Meals',
    ingredients: ['chickpeas', 'tomato', 'cucumber', 'lemon'],
    instructions: `1. Drain and rinse cooked chickpeas.
2. Chop tomato and cucumber.
3. Combine everything in a bowl.
4. Add lemon juice and olive oil.
5. Season with salt and pepper.
6. Toss and serve fresh.`,
  },
  {
    name: 'Vegetable Biryani',
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=700',
    time: '45 mins',
    servings: '4 servings',
    tag: 'Main Course',
    ingredients: ['basmati rice', 'carrot', 'beans', 'spices'],
    instructions: `1. Wash and soak basmati rice.
2. Sauté onions and whole spices.
3. Add vegetables, yogurt and biryani spices.
4. Add rice and measured water.
5. Cover and cook until rice is done.
6. Rest briefly and serve with raita.`,
  },
  {
    name: 'Banana Pancakes',
    image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=700',
    time: '15 mins',
    servings: '2 servings',
    tag: 'Cakes & Desserts',
    ingredients: ['banana', 'flour', 'milk', 'sugar'],
    instructions: `1. Mash a ripe banana in a bowl.
2. Add flour, milk and a little sugar.
3. Mix into a smooth batter.
4. Heat a lightly greased pan.
5. Pour small portions and cook both sides.
6. Serve with honey or fruit.`,
  },
  {
    name: 'Roasted Vegetable Wrap',
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=700',
    time: '20 mins',
    servings: '2 wraps',
    tag: 'Healthy Meals',
    ingredients: ['tortilla', 'capsicum', 'carrot', 'lettuce'],
    instructions: `1. Slice the vegetables.
2. Toss with olive oil and seasoning.
3. Roast or pan-cook until tender.
4. Warm the tortillas.
5. Add vegetables and lettuce.
6. Roll tightly and serve.`,
  },
]

const categories = [
  'All',
  'Festive Specials',
  'Cakes & Desserts',
  'Cookies & Snacks',
  'Drinks',
  'Healthy Meals',
  'Main Course',
]

function parseRecipeSections(recipe: string): ParsedRecipe {
  const result: ParsedRecipe = {
    name: '',
    description: '',
    time: '',
    ingredients: [],
    steps: [],
    tip: '',
    hasStructure: false,
  }

  const lines = recipe
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)

  let currentSection = ''

  for (const originalLine of lines) {
    const clean = originalLine
      .replace(/\*\*/g, '')
      .replace(/^#+\s*/, '')
      .trim()

    const headingMatch = clean.match(
      /^(?:🍽️\s*)?(?:recipe name|title|name)\s*:\s*(.*)$/i,
    )

    if (headingMatch) {
      result.name = headingMatch[1].trim()
      currentSection = ''
      continue
    }

    if (/^(?:✨\s*)?(?:description|short description)\s*:?\s*/i.test(clean)) {
      currentSection = 'description'
      result.description = clean.replace(/^(?:✨\s*)?(?:description|short description)\s*:?\s*/i, '').trim()
      continue
    }

    if (/^(?:⏱️?\s*)?(?:preparation time|prep time|cooking time|time)\s*:?\s*/i.test(clean)) {
      currentSection = 'time'
      result.time = clean.replace(/^(?:⏱️?\s*)?(?:preparation time|prep time|cooking time|time)\s*:?\s*/i, '').trim()
      continue
    }

    if (/^(?:🥕\s*)?ingredients\s*:?\s*$/i.test(clean)) {
      currentSection = 'ingredients'
      continue
    }

    if (/^(?:👨‍🍳\s*)?(?:cooking steps|instructions|directions|method|steps)\s*:?\s*$/i.test(clean)) {
      currentSection = 'steps'
      continue
    }

    if (/^(?:🎄\s*)?(?:chef'?s tip|serving tip|tip)\s*:?\s*/i.test(clean)) {
      currentSection = 'tip'
      result.tip = clean.replace(/^(?:🎄\s*)?(?:chef'?s tip|serving tip|tip)\s*:?\s*/i, '').trim()
      continue
    }

    if (/^ingredients\s*:/i.test(clean)) {
      currentSection = 'ingredients'
      const value = clean.replace(/^ingredients\s*:/i, '').trim()
      if (value) result.ingredients.push(value)
      continue
    }

    if (/^(?:instructions|directions|steps)\s*:/i.test(clean)) {
      currentSection = 'steps'
      const value = clean.replace(/^(?:instructions|directions|steps)\s*:/i, '').trim()
      if (value) result.steps.push(value)
      continue
    }

    if (/^description\s*:/i.test(clean)) {
      currentSection = 'description'
      result.description = clean.replace(/^description\s*:/i, '').trim()
      continue
    }

    if (/^(?:prep(?:aration)? time|cooking time)\s*:/i.test(clean)) {
      currentSection = 'time'
      result.time = clean.replace(/^(?:prep(?:aration)? time|cooking time)\s*:/i, '').trim()
      continue
    }

    if (/^(?:chef'?s tip|serving tip|tip)\s*:/i.test(clean)) {
      currentSection = 'tip'
      result.tip = clean.replace(/^(?:chef'?s tip|serving tip|tip)\s*:/i, '').trim()
      continue
    }

    if (!result.name && !currentSection && !/^[-*•\d]/.test(clean)) {
      result.name = clean.replace(/^🍽️\s*/, '')
      continue
    }

    const item = clean
      .replace(/^[-*•]\s*/, '')
      .replace(/^\d+[.)]\s*/, '')
      .trim()

    if (!item) continue

    if (currentSection === 'description') {
      result.description += `${result.description ? ' ' : ''}${item}`
    } else if (currentSection === 'time') {
      result.time += `${result.time ? ' ' : ''}${item}`
    } else if (currentSection === 'ingredients') {
      result.ingredients.push(item)
    } else if (currentSection === 'steps') {
      result.steps.push(item)
    } else if (currentSection === 'tip') {
      result.tip += `${result.tip ? ' ' : ''}${item}`
    } else if (!result.name) {
      result.name = item
    }
  }

  result.name = result.name
    .replace(/^🍽️\s*/, '')
    .replace(/^recipe name\s*:\s*/i, '')
    .trim()

  result.hasStructure =
    result.ingredients.length > 0 || result.steps.length > 0

  if (!result.hasStructure) result.name = ''

  return result
}

function App() {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem(TOKEN_KEY),
  )
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [showAuth, setShowAuth] = useState(false)
  const [authChecking, setAuthChecking] = useState(true)

  const [ingredients, setIngredients] = useState('')
  const [favourites, setFavourites] = useState<string[]>([])
  const [favoritesLoading, setFavoritesLoading] = useState(false)
  const [favoriteAction, setFavoriteAction] = useState<string | null>(null)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [favoriteMessage, setFavoriteMessage] = useState('')

  const [generatedRecipe, setGeneratedRecipe] = useState<string | null>(null)
  const [generatedIngredients, setGeneratedIngredients] = useState('')
  const [loading, setLoading] = useState(false)
  const [recipeError, setRecipeError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [voiceMessage, setVoiceMessage] = useState('Just say...')
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [copied, setCopied] = useState(false)

  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([])
  const [savingRecipe, setSavingRecipe] = useState(false)
  const [savedRecipesLoading, setSavedRecipesLoading] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  const [showAddRecipe, setShowAddRecipe] = useState(false)
  const [manualName, setManualName] = useState('')
  const [manualIngredients, setManualIngredients] = useState('')
  const [manualPrepTime, setManualPrepTime] = useState('15')
  const [manualInstructions, setManualInstructions] = useState('')
  const [manualSaving, setManualSaving] = useState(false)

  const [selectedRecipe, setSelectedRecipe] =
    useState<RecipeDetailsData | null>(null)

  const [recipeSearch, setRecipeSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [timeFilter, setTimeFilter] = useState('Any time')

  const formattedRecipe = generatedRecipe
    ? parseRecipeSections(generatedRecipe)
    : null

  const authHeaders = (currentToken = token) => ({
    Authorization: `Bearer ${currentToken}`,
  })

  const openLogin = () => setShowAuth(true)

  const handleAuthSuccess = (newToken: string, user: AuthUser) => {
    localStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
    setCurrentUser(user)
    setShowAuth(false)

    setFavourites([])
    setSavedRecipes([])
    setSaveMessage('')
    setFavoriteMessage('')
    setShowFavoritesOnly(false)
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setCurrentUser(null)

    setSavedRecipes([])
    setFavourites([])
    setShowFavoritesOnly(false)
    setShowAuth(false)

    setSaveMessage('')
    setFavoriteMessage('')
    setSavedRecipesLoading(false)
    setFavoritesLoading(false)
    setShowAddRecipe(false)
  }

  useEffect(() => {
    let active = true

    const verifySession = async () => {
      if (!token) {
        if (active) {
          setCurrentUser(null)
          setAuthChecking(false)
        }
        return
      }

      setAuthChecking(true)

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          localStorage.removeItem(TOKEN_KEY)

          if (active) {
            setToken(null)
            setCurrentUser(null)
          }
          return
        }

        const data = await response.json()

        if (active) {
          setCurrentUser(data.user || data)
        }
      } catch (error) {
        console.error('Session verification error:', error)

        localStorage.removeItem(TOKEN_KEY)

        if (active) {
          setToken(null)
          setCurrentUser(null)
        }
      } finally {
        if (active) {
          setAuthChecking(false)
        }
      }
    }

    verifySession()

    return () => {
      active = false
    }
  }, [token])

  useEffect(() => {
    if (token && currentUser) {
      loadSavedRecipes()
      loadFavorites()
    } else {
      setSavedRecipes([])
      setFavourites([])
    }
  }, [token, currentUser])

  const loadFavorites = async () => {
    if (!token || !currentUser) return

    setFavoritesLoading(true)

    try {
      const response = await fetch(`${API_URL}/favorites`, {
        headers: authHeaders(),
      })

      const data = await response.json()

      if (response.status === 401) {
        logout()
        return
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load favourites.')
      }

      setFavourites(
        (data.favorites || []).map(
          (item: { recipe_name: string }) => item.recipe_name,
        ),
      )
    } catch (error) {
      console.error('Load favourites error:', error)
      setFavoriteMessage(
        error instanceof Error ? error.message : 'Could not load favourites.',
      )
    } finally {
      setFavoritesLoading(false)
    }
  }

  const toggleFavourite = async (name: string) => {
    if (!token || !currentUser) {
      setFavoriteMessage('Please sign in to save your favourite recipes.')
      openLogin()
      return
    }

    if (favoriteAction) return

    const isFavorite = favourites.includes(name)
    setFavoriteAction(name)
    setFavoriteMessage('')

    try {
      const response = await fetch(
        isFavorite
          ? `${API_URL}/favorites/${encodeURIComponent(name)}`
          : `${API_URL}/favorites`,
        {
          method: isFavorite ? 'DELETE' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
          },
          ...(isFavorite
            ? {}
            : { body: JSON.stringify({ recipe_name: name }) }),
        },
      )

      const data = await response.json()

      if (response.status === 401) {
        logout()
        throw new Error('Your session expired. Please sign in again.')
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to update favourites.')
      }

      setFavourites(current =>
        isFavorite
          ? current.filter(item => item !== name)
          : [...current, name],
      )

      setFavoriteMessage(
        isFavorite
          ? `${name} removed from favourites.`
          : `${name} added to favourites! ❤️`,
      )
    } catch (error) {
      setFavoriteMessage(
        error instanceof Error ? error.message : 'Could not update favourites.',
      )
    } finally {
      setFavoriteAction(null)
    }
  }

  const loadSavedRecipes = async () => {
    if (!token || !currentUser) {
      setSavedRecipes([])
      return
    }

    setSavedRecipesLoading(true)

    try {
      const response = await fetch(`${API_URL}/recipes`, {
        headers: authHeaders(),
      })

      const data = await response.json()

      if (response.status === 401) {
        logout()
        return
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load recipes.')
      }

      setSavedRecipes(data.recipes || [])
    } catch (error) {
      console.error('Load recipes error:', error)
      setSaveMessage(
        error instanceof Error ? error.message : 'Could not load recipes.',
      )
    } finally {
      setSavedRecipesLoading(false)
    }
  }

  const saveRecipe = async () => {
    if (!token || !currentUser) {
      openLogin()
      setSaveMessage('Please sign in to save recipes.')
      return
    }

    if (!generatedRecipe || !generatedIngredients) return

    setSavingRecipe(true)
    setSaveMessage('')

    try {
      const recipeName =
        formattedRecipe?.name ||
        generatedRecipe.split('\n')[0]
          .replace(/^[^a-zA-Z0-9]+/, '')
          .replace(/\*/g, '')
          .trim() || 'AI Generated Recipe'

      const response = await fetch(`${API_URL}/recipes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({
          recipe_name: recipeName,
          ingredients: generatedIngredients,
          prep_time: 0,
          recipe: generatedRecipe,
        }),
      })

      const data = await response.json()

      if (response.status === 401) {
        logout()
        throw new Error('Your session expired. Please sign in again.')
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save recipe.')
      }

      setSaveMessage('Recipe saved successfully! 🎄')
      await loadSavedRecipes()
    } catch (error) {
      setSaveMessage(
        error instanceof Error ? error.message : 'Could not save recipe.',
      )
    } finally {
      setSavingRecipe(false)
    }
  }

  const addManualRecipe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!token || !currentUser) {
      openLogin()
      setSaveMessage('Please sign in to add your own recipes.')
      return
    }

    if (
      !manualName.trim() ||
      !manualIngredients.trim() ||
      !manualInstructions.trim()
    ) {
      setSaveMessage('Please fill in all recipe details.')
      return
    }

    setManualSaving(true)
    setSaveMessage('')

    try {
      const response = await fetch(`${API_URL}/recipes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({
          recipe_name: manualName.trim(),
          ingredients: manualIngredients.trim(),
          prep_time: Number(manualPrepTime) || 0,
          recipe: manualInstructions.trim(),
        }),
      })

      const data = await response.json()

      if (response.status === 401) {
        logout()
        throw new Error('Your session expired. Please sign in again.')
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to add recipe.')
      }

      setManualName('')
      setManualIngredients('')
      setManualPrepTime('15')
      setManualInstructions('')
      setShowAddRecipe(false)
      setSaveMessage('Your recipe was added successfully! 🎄')

      await loadSavedRecipes()
    } catch (error) {
      setSaveMessage(
        error instanceof Error ? error.message : 'Could not add recipe.',
      )
    } finally {
      setManualSaving(false)
    }
  }

  const deleteRecipe = async (id: number) => {
    if (!token || !currentUser) {
      openLogin()
      return
    }

    if (!window.confirm('Are you sure you want to delete this recipe?')) return

    try {
      const response = await fetch(`${API_URL}/recipes/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })

      const data = await response.json()

      if (response.status === 401) {
        logout()
        throw new Error('Your session expired. Please sign in again.')
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to delete recipe.')
      }

      setSavedRecipes(current =>
        current.filter(recipe => recipe.id !== id),
      )
      setSaveMessage('Recipe deleted successfully.')
    } catch (error) {
      setSaveMessage(
        error instanceof Error ? error.message : 'Could not delete recipe.',
      )
    }
  }

  const generateRecipe = async () => {
    if (!ingredients.trim()) {
      alert('Please enter some ingredients first!')
      return
    }

    setLoading(true)
    setRecipeError('')
    setGeneratedRecipe(null)
    setCopied(false)

    try {
      const response = await fetch(`${API_URL}/generate-recipe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: ingredients.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to generate recipe.')
      }

      if (!data.recipe) {
        throw new Error('AI did not return a recipe. Please try again.')
      }

      setGeneratedRecipe(data.recipe)
      setGeneratedIngredients(ingredients.trim())

      setTimeout(() => {
        document.getElementById('generated-recipe')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }, 100)
    } catch (error) {
      setRecipeError(
        error instanceof Error ? error.message : 'Something went wrong.',
      )
    } finally {
      setLoading(false)
    }
  }

  const startVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      setVoiceMessage('Voice recognition is not supported in this browser.')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = false

    recognition.onstart = () => setVoiceMessage('Listening... Speak now!')

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setIngredients(transcript)
      setVoiceMessage(`I heard: "${transcript}"`)
    }

    recognition.onerror = () => {
      setVoiceMessage('Please try speaking again.')
    }

    recognition.start()
  }

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (email.trim()) setSubscribed(true)
  }

  const copyGeneratedRecipe = async () => {
    if (!generatedRecipe) return

    try {
      await navigator.clipboard.writeText(generatedRecipe)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert('Unable to copy. Please select and copy the recipe manually.')
    }
  }

  const openPopularRecipe = (recipe: Recipe) => {
    setSelectedRecipe({
      name: recipe.name,
      image: recipe.image,
      time: recipe.time,
      servings: recipe.servings,
      ingredients: recipe.ingredients.join(', '),
      instructions: recipe.instructions,
    })
  }

  const openSavedRecipe = (saved: SavedRecipe) => {
    setSelectedRecipe({
      name: saved.recipe_name || 'AI Generated Recipe',
      time: saved.prep_time > 0
        ? `${saved.prep_time} minutes`
        : 'Not specified',
      servings: 'Not specified',
      ingredients: saved.ingredients,
      instructions: saved.recipe,
    })
  }

  const filteredRecipes = recipes.filter(recipe => {
    const search = recipeSearch.toLowerCase().trim()

    const matchesSearch =
      recipe.name.toLowerCase().includes(search) ||
      recipe.ingredients.some(item =>
        item.toLowerCase().includes(search),
      ) ||
      recipe.tag.toLowerCase().includes(search)

    const matchesCategory =
      categoryFilter === 'All' || recipe.tag === categoryFilter

    const minutes = Number.parseInt(recipe.time, 10)

    const matchesTime =
      timeFilter === 'Any time' ||
      (timeFilter === '15 minutes or less' && minutes <= 15) ||
      (timeFilter === '30 minutes or less' && minutes <= 30) ||
      (timeFilter === '45 minutes or less' && minutes <= 45)

    const matchesFavorites =
      !showFavoritesOnly || favourites.includes(recipe.name)

    return (
      matchesSearch &&
      matchesCategory &&
      matchesTime &&
      matchesFavorites
    )
  })

  const clearFilters = () => {
    setRecipeSearch('')
    setCategoryFilter('All')
    setTimeFilter('Any time')
    setShowFavoritesOnly(false)
  }

  return (
    <div className="min-h-screen bg-[#fff7e9] text-[#26382b] overflow-hidden">
      <header className="relative z-20 bg-[#fff9ef]/95 border-b border-[#eadbc4]">
        <div className="max-w-[1450px] mx-auto px-5 md:px-10 py-4 flex items-center justify-between gap-5">
          <a href="#home" className="flex items-center gap-2 shrink-0">
            <div className="w-12 h-12 rounded-full border-2 border-[#bd9b59] flex items-center justify-center">
              <ChefHat size={29} />
            </div>
            <span className="text-xl md:text-2xl font-serif font-bold">
              Festive <span className="text-[#b51f2b]">Food AI</span> 🎄
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-7 bg-white/80 rounded-full px-8 py-4 shadow-sm">
            <a href="#home" className="text-[#b51f2b] font-bold flex gap-2 items-center"><Home size={17} /> Home</a>
            <a href="#recipes" className="flex gap-2 items-center hover:text-[#b51f2b]"><Users size={17} /> Explore</a>
            <a href="#ai" className="flex gap-2 items-center hover:text-[#b51f2b]"><Sparkles size={17} /> AI Kitchen</a>
            <a href="#my-recipes" className="flex gap-2 items-center hover:text-[#b51f2b]"><Heart size={17} /> My Recipes</a>
            <a href="#community" className="flex gap-2 items-center hover:text-[#b51f2b]"><Users size={17} /> Community</a>
            <a href="#about" className="flex gap-2 items-center hover:text-[#b51f2b]"><ChefHat size={17} /> About</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => document.getElementById('recipe-search')?.focus()}
              aria-label="Search recipes"
            >
              <Search size={23} />
            </button>

            <button
              onClick={() => {
                if (!token || !currentUser) {
                  openLogin()
                  return
                }
                setShowFavoritesOnly(true)
                document.getElementById('recipes')?.scrollIntoView({ behavior: 'smooth' })
              }}
              aria-label="Show favourites"
            >
              <Heart size={23} className="text-[#b51f2b]" />
            </button>

            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs text-[#776c60]">Welcome back</p>
                  <p className="font-bold text-sm text-[#174b35] max-w-[130px] truncate">
                    {currentUser.name}
                  </p>
                </div>
                <button
                  onClick={logout}
                  className="bg-[#174b35] text-white px-5 py-3 rounded-full font-semibold hover:bg-[#103b29] transition"
                >
                  <LogOut size={17} className="inline mr-2" />
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={openLogin}
                disabled={authChecking}
                className="bg-[#b51f2b] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#8e1721] transition disabled:opacity-60"
              >
                <User size={17} className="inline mr-2" />
                {authChecking ? 'Checking...' : 'Sign In'}
              </button>
            )}
          </div>

          <button
            className="lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="lg:hidden bg-white p-5 flex flex-col gap-4 shadow-lg">
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#recipes" onClick={() => setMenuOpen(false)}>Explore Recipes</a>
            <a href="#ai" onClick={() => setMenuOpen(false)}>AI Kitchen</a>
            <a href="#my-recipes" onClick={() => setMenuOpen(false)}>My Recipes</a>
            <a href="#community" onClick={() => setMenuOpen(false)}>Community</a>

            {currentUser ? (
              <>
                <p className="text-sm font-semibold text-[#174b35]">
                  Signed in as {currentUser.name}
                </p>
                <button onClick={logout} className="text-left text-[#b51f2b] font-bold">
                  <LogOut size={17} className="inline mr-2" />Logout
                </button>
              </>
            ) : (
              <button onClick={() => { setMenuOpen(false); openLogin() }} className="text-left text-[#b51f2b] font-bold">
                <User size={17} className="inline mr-2" />Sign In / Sign Up
              </button>
            )}
          </div>
        )}
      </header>

      <section id="home" className="relative min-h-[530px] bg-[#f9e9d3]">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=1800" className="w-full h-full object-cover opacity-20" alt="" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#fff1df] via-[#fff1df]/95 to-transparent" />
        </div>

        <div className="relative max-w-[1450px] mx-auto px-6 md:px-12 py-16 md:py-20 grid lg:grid-cols-2 items-center gap-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 bg-[#174b35] text-white px-5 py-2 rounded-full text-sm font-semibold">❄ Cook · Share · Celebrate</span>
            <h1 className="font-serif text-5xl md:text-7xl font-bold leading-[1.08] mt-6">
              Your Ingredients.<br />Our AI. <span className="text-[#b51f2b]">Your Next Meal.</span>
            </h1>
            <p className="text-lg md:text-xl text-[#574d41] mt-5 max-w-xl">
              Discover delicious festive recipes, get AI-powered suggestions and make magic in your kitchen this Christmas! ❤️
            </p>

            <div id="ai" className="mt-7 bg-white rounded-full p-2 shadow-lg flex items-center gap-2 sm:gap-3 max-w-2xl border border-[#f0ddc5]">
              <Utensils className="ml-2 sm:ml-3 text-[#a77a39] shrink-0" />
              <input
                value={ingredients}
                onChange={event => setIngredients(event.target.value)}
                onKeyDown={event => event.key === 'Enter' && generateRecipe()}
                placeholder="Enter ingredients (e.g. tomato, cheese...)"
                className="min-w-0 flex-1 outline-none bg-transparent py-3 text-sm md:text-base"
                disabled={loading}
              />

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={startVoice}
                  disabled={loading}
                  title="Speak your ingredients"
                  aria-label="Speak your ingredients"
                  className="bg-[#174b35] text-white rounded-full w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center hover:bg-[#103b29] transition disabled:opacity-60"
                >
                  <Mic size={21} />
                </button>

                <button
                  onClick={generateRecipe}
                  disabled={loading}
                  className="bg-[#bd1e2b] text-white rounded-full px-3 sm:px-5 md:px-7 py-3 sm:py-4 font-bold flex items-center gap-2 hover:bg-[#941521] transition whitespace-nowrap disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      <span className="hidden sm:inline">Creating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={17} />
                      <span className="hidden sm:inline">Generate Recipe</span>
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </div>
            </div>

            {voiceMessage !== 'Just say...' && (
              <p className="text-sm text-[#174b35] mt-3 font-semibold">
                <Mic size={15} className="inline mr-2" />
                {voiceMessage}
              </p>
            )}

            <div className="flex flex-wrap gap-2 mt-4">
              {['🍎 Christmas Cake', '🌲 Hot Chocolate', '⭐ Gingerbread Cookies', 'More Ideas →'].map(item => (
                <button key={item} onClick={() => setIngredients(item.replace(/^[^ ]+ /, ''))} className="bg-white/80 border border-[#eadbc4] rounded-full px-4 py-2 text-sm hover:bg-[#174b35] hover:text-white transition">{item}</button>
              ))}
            </div>
            <p className="text-sm text-[#71665a] mt-3">✨ Powered by Groq AI</p>
          </div>

          <div className="relative flex justify-center items-center min-h-[320px]">
            <div className="absolute text-4xl top-2 right-10 animate-bounce">❄️</div>
            <div className="absolute text-3xl bottom-8 left-5">✨</div>
            <div className="relative text-center">
              <div className="text-[150px] md:text-[220px] leading-none drop-shadow-2xl">🎅</div>
              <div className="bg-white/90 rounded-2xl shadow-lg p-4 -mt-4 font-serif text-xl font-bold rotate-[-3deg]">Good Food, Good Mood! ❤️</div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1400px] mx-auto px-5 md:px-10 py-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: <WandSparkles size={27} />, title: 'AI Recipe Generator', desc: 'Turn ingredients into amazing recipes.', color: 'bg-[#17613f]', href: '#ai' },
          { icon: <Mic size={27} />, title: 'Voice Assistant', desc: 'Speak your recipe idea in any language.', color: 'bg-[#d95a62]', href: '#ai' },
          { icon: <Heart size={27} />, title: 'Save Favorites', desc: 'Keep your favorite recipes handy.', color: 'bg-[#e9a21c]', href: '#recipes' },
          { icon: <Users size={27} />, title: 'Share Recipes', desc: 'Share your culinary creations with others.', color: 'bg-[#17613f]', href: '#community' },
        ].map(feature => (
          <a href={feature.href} key={feature.title} className="bg-white/80 border border-[#efdfca] shadow-sm rounded-3xl p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-lg transition">
            <div className={`${feature.color} text-white w-14 h-14 rounded-full flex items-center justify-center shrink-0`}>{feature.icon}</div>
            <div className="flex-1"><h3 className="font-serif font-bold text-lg">{feature.title}</h3><p className="text-sm text-[#71665a] mt-1">{feature.desc}</p></div>
            <ArrowRight size={19} />
          </a>
        ))}
      </section>

      {(loading || recipeError || generatedRecipe) && (
        <section id="generated-recipe" className="max-w-[1100px] mx-auto px-5 md:px-10 py-10 scroll-mt-8">
          <div className="bg-white rounded-[30px] border border-[#eadbc4] shadow-xl overflow-hidden">
            <div className="relative bg-[#174b35] text-white p-6 md:p-8 overflow-hidden">
              <div className="absolute -right-8 -top-10 text-[130px] opacity-10">🎄</div>
              <div className="relative flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                  <Sparkles size={25} />
                </div>
                <div>
                  <p className="text-[#f2d27c] text-xs font-bold tracking-[0.18em]">YOUR PERSONAL AI CHEF</p>
                  <h2 className="font-serif text-2xl md:text-3xl font-bold mt-1">Your AI Generated Recipe</h2>
                </div>
              </div>
              {generatedIngredients && (
                <p className="relative text-green-100 text-sm mt-4">
                  <Utensils size={15} className="inline mr-2" />
                  Made with: {generatedIngredients}
                </p>
              )}
            </div>

            <div className="p-5 md:p-9">
              {loading && (
                <div className="text-center py-12">
                  <LoaderCircle size={48} className="mx-auto text-[#b51f2b] animate-spin" />
                  <h3 className="font-serif text-2xl font-bold mt-5">Your AI chef is cooking...</h3>
                  <p className="text-[#776c60] mt-2">Finding the perfect recipe for your ingredients.</p>
                  <div className="text-4xl mt-5 animate-bounce">🍳 🎄</div>
                </div>
              )}

              {recipeError && !loading && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-red-700 font-bold">
                    <AlertCircle size={22} />Recipe generation failed
                  </div>
                  <p className="text-red-700 mt-2 text-sm">{recipeError}</p>
                  <button onClick={generateRecipe} className="mt-4 bg-[#b51f2b] text-white px-6 py-3 rounded-full font-semibold">
                    Try Again
                  </button>
                </div>
              )}

              {generatedRecipe && !loading && formattedRecipe && (
                <>
                  <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                    <span className="bg-[#e8f2e9] text-[#17613f] px-4 py-2 rounded-full text-sm font-bold">
                      <Sparkles size={15} className="inline mr-1" />
                      Generated by Groq AI
                    </span>

                    <button
                      onClick={copyGeneratedRecipe}
                      className="border border-[#d8c6ac] rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-[#f9e8d5] transition"
                    >
                      {copied ? (
                        <><Check size={16} className="inline mr-2 text-green-700" />Copied!</>
                      ) : (
                        <><Copy size={16} className="inline mr-2" />Copy Recipe</>
                      )}
                    </button>
                  </div>

                  {formattedRecipe.hasStructure ? (
                    <div className="space-y-7">
                      <div>
                        <span className="text-xs uppercase tracking-[0.2em] font-bold text-[#b51f2b]">
                          ✨ Fresh from your AI kitchen
                        </span>
                        <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#174b35] mt-2">
                          {formattedRecipe.name || 'Your Special Recipe'}
                        </h2>
                        {formattedRecipe.description && (
                          <p className="text-[#776c60] leading-7 mt-3 max-w-3xl">
                            {formattedRecipe.description}
                          </p>
                        )}
                      </div>

                      {formattedRecipe.time && (
                        <div className="inline-flex items-center gap-3 bg-[#fff7e9] border border-[#eadbc4] rounded-2xl px-5 py-3">
                          <div className="w-10 h-10 bg-[#174b35] text-white rounded-full flex items-center justify-center">
                            <Clock size={20} />
                          </div>
                          <div>
                            <p className="text-xs text-[#776c60] font-semibold uppercase tracking-wide">Preparation time</p>
                            <p className="font-bold text-[#174b35]">{formattedRecipe.time}</p>
                          </div>
                        </div>
                      )}

                      {formattedRecipe.ingredients.length > 0 && (
                        <div className="bg-[#fffaf2] border border-[#eadbc4] rounded-3xl p-5 md:p-7">
                          <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-[#e8f2e9] text-[#17613f] flex items-center justify-center">
                              <Utensils size={21} />
                            </div>
                            <div>
                              <h3 className="font-serif text-xl md:text-2xl font-bold text-[#174b35]">Ingredients</h3>
                              <p className="text-xs text-[#776c60] mt-1">{formattedRecipe.ingredients.length} items needed</p>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3">
                            {formattedRecipe.ingredients.map((item, index) => (
                              <div key={index} className="flex items-start gap-3 bg-white rounded-xl border border-[#efe5d7] px-4 py-3">
                                <span className="w-6 h-6 shrink-0 rounded-full bg-[#e8f2e9] text-[#17613f] flex items-center justify-center text-xs font-bold">
                                  {index + 1}
                                </span>
                                <span className="text-sm text-[#374438] leading-6">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formattedRecipe.steps.length > 0 && (
                        <div>
                          <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-[#fff0ed] text-[#b51f2b] flex items-center justify-center">
                              <ChefHat size={22} />
                            </div>
                            <div>
                              <h3 className="font-serif text-xl md:text-2xl font-bold text-[#174b35]">Let's Start Cooking!</h3>
                              <p className="text-xs text-[#776c60] mt-1">Follow these simple steps.</p>
                            </div>
                          </div>

                          <div className="space-y-4">
                            {formattedRecipe.steps.map((step, index) => (
                              <div key={index} className="flex gap-4 items-start">
                                <div className="w-9 h-9 shrink-0 rounded-full bg-[#174b35] text-white flex items-center justify-center font-bold text-sm shadow-sm">
                                  {index + 1}
                                </div>
                                <p className="text-[#374438] leading-7 pt-1 flex-1">{step}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formattedRecipe.tip && (
                        <div className="bg-[#fff7e1] border border-[#f0d99e] rounded-2xl p-5 flex gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#f4dfaa] text-[#805c19] flex items-center justify-center shrink-0">
                            <Lightbulb size={21} />
                          </div>
                          <div>
                            <h3 className="font-bold text-[#805c19]">Chef's Tip</h3>
                            <p className="text-sm text-[#695536] leading-6 mt-1">{formattedRecipe.tip}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-[#fffaf2] border border-[#eadbc4] rounded-2xl p-5 md:p-7">
                      <h3 className="font-serif text-2xl font-bold text-[#174b35] mb-4">
                        Your Recipe
                      </h3>
                      <div className="whitespace-pre-wrap break-words text-[#374438] leading-8 text-sm md:text-base">
                        {generatedRecipe}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-[#eadbc4] mt-8 pt-6 flex flex-wrap gap-3">
                    <button
                      onClick={saveRecipe}
                      disabled={savingRecipe}
                      className="bg-[#fff0ed] text-[#b51f2b] px-5 py-3 rounded-full font-semibold hover:bg-[#ffe3df] transition disabled:opacity-60"
                    >
                      {savingRecipe ? (
                        <><LoaderCircle size={17} className="inline mr-2 animate-spin" />Saving...</>
                      ) : (
                        <><Heart size={17} className="inline mr-2" />Save Recipe</>
                      )}
                    </button>

                    <button
                      onClick={generateRecipe}
                      className="bg-[#174b35] text-white px-5 py-3 rounded-full font-semibold hover:bg-[#103b29] transition"
                    >
                      <Sparkles size={17} className="inline mr-2" />
                      Generate Another
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {saveMessage && (
        <div className="max-w-[1200px] mx-auto px-5 md:px-10 -mt-4 pb-4">
          <p className="rounded-xl bg-white border border-[#eadbc4] px-5 py-3 text-sm text-[#174b35]">{saveMessage}</p>
        </div>
      )}

      <section id="my-recipes" className="max-w-[1200px] mx-auto px-5 md:px-10 py-10 scroll-mt-8">
        <div className="bg-white rounded-[30px] border border-[#eadbc4] shadow-md p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-3">
                <Heart className="text-[#b51f2b]" size={30} />
                <h2 className="font-serif text-3xl font-bold">My Saved Recipes</h2>
              </div>
              <p className="text-[#776c60] mt-2">
                {currentUser
                  ? `Your personal recipe collection, ${currentUser.name}.`
                  : 'Sign in to create your own personal recipe collection.'}
              </p>
            </div>

            {currentUser && (
              <button
                onClick={loadSavedRecipes}
                disabled={savedRecipesLoading}
                className="border border-[#d8c6ac] rounded-full px-4 py-2 font-semibold hover:bg-[#f9e8d5] disabled:opacity-60"
              >
                <RefreshCw size={16} className={`inline mr-2 ${savedRecipesLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            )}
          </div>

          {currentUser ? (
            <>
              <button
                onClick={() => { setShowAddRecipe(!showAddRecipe); setSaveMessage('') }}
                className="mb-6 bg-[#174b35] text-white rounded-full px-6 py-3 font-semibold hover:bg-[#103b29] transition"
              >
                {showAddRecipe ? <X size={18} className="inline mr-2" /> : <Plus size={18} className="inline mr-2" />}
                {showAddRecipe ? 'Close Form' : 'Add Your Own Recipe'}
              </button>

              {showAddRecipe && (
                <form onSubmit={addManualRecipe} className="mb-8 bg-[#fff9ef] border border-[#eadbc4] rounded-3xl p-5 md:p-7">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-[#174b35] text-white rounded-full flex items-center justify-center">
                      <BookOpen size={23} />
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl font-bold">Add Your Favourite Recipe</h3>
                      <p className="text-sm text-[#776c60]">Share your own cooking creation.</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold text-sm mb-2">Recipe Name *</label>
                      <input type="text" value={manualName} onChange={event => setManualName(event.target.value)} placeholder="Example: Christmas Chocolate Cake" required className="w-full bg-white border border-[#d8c6ac] rounded-xl px-4 py-3 outline-none focus:border-[#174b35]" />
                    </div>
                    <div>
                      <label className="block font-semibold text-sm mb-2">Preparation Time (minutes)</label>
                      <input type="number" min="0" value={manualPrepTime} onChange={event => setManualPrepTime(event.target.value)} className="w-full bg-white border border-[#d8c6ac] rounded-xl px-4 py-3 outline-none focus:border-[#174b35]" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-semibold text-sm mb-2">Ingredients *</label>
                      <textarea value={manualIngredients} onChange={event => setManualIngredients(event.target.value)} placeholder="Flour, sugar, butter, milk..." required rows={3} className="w-full bg-white border border-[#d8c6ac] rounded-xl px-4 py-3 outline-none focus:border-[#174b35] resize-y" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-semibold text-sm mb-2">Cooking Instructions *</label>
                      <textarea value={manualInstructions} onChange={event => setManualInstructions(event.target.value)} placeholder="Write your cooking steps here..." required rows={6} className="w-full bg-white border border-[#d8c6ac] rounded-xl px-4 py-3 outline-none focus:border-[#174b35] resize-y" />
                    </div>
                  </div>

                  <button type="submit" disabled={manualSaving} className="mt-6 bg-[#b51f2b] text-white rounded-full px-7 py-3 font-bold hover:bg-[#921923] transition disabled:opacity-60">
                    {manualSaving
                      ? <><LoaderCircle size={18} className="inline mr-2 animate-spin" />Saving Recipe...</>
                      : <><Plus size={18} className="inline mr-2" />Save My Recipe</>}
                  </button>
                </form>
              )}

              {savedRecipesLoading ? (
                <div className="py-10 text-center text-[#776c60]">
                  <LoaderCircle className="animate-spin mx-auto mb-3" size={32} />
                  Loading your recipes...
                </div>
              ) : savedRecipes.length === 0 ? (
                <div className="text-center py-10 bg-[#fff9ef] rounded-2xl border border-dashed border-[#d8c6ac]">
                  <span className="text-5xl">🍽️</span>
                  <h3 className="font-serif text-xl font-bold mt-3">No saved recipes yet</h3>
                  <p className="text-sm text-[#776c60] mt-2">Generate a recipe or add your own recipe.</p>
                  <button
                    onClick={() => {
                      setShowAddRecipe(true)
                      document.getElementById('my-recipes')?.scrollIntoView({ behavior: 'smooth' })
                    }}
                    className="mt-5 bg-[#174b35] text-white rounded-full px-5 py-3 font-semibold"
                  >
                    Add Your First Recipe <ArrowRight size={16} className="inline ml-1" />
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-5">
                  {savedRecipes.map(saved => (
                    <article key={saved.id} className="border border-[#eadbc4] rounded-2xl p-5 bg-[#fffdf9]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#b51f2b] uppercase tracking-wide">Saved Recipe</span>
                          <h3 className="font-serif text-xl font-bold mt-2">{saved.recipe_name || 'AI Generated Recipe'}</h3>
                          {saved.prep_time > 0 && (
                            <p className="text-sm text-[#776c60] mt-2">
                              <Clock size={15} className="inline mr-1" />
                              Preparation: {saved.prep_time} minutes
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => deleteRecipe(saved.id)}
                          aria-label="Delete saved recipe"
                          title="Delete recipe"
                          className="shrink-0 rounded-full p-2 text-[#b51f2b] hover:bg-[#fff0ed]"
                        >
                          <Trash2 size={19} />
                        </button>
                      </div>
                      <div className="mt-4">
                        <p className="font-semibold text-sm text-[#174b35]">Ingredients</p>
                        <p className="text-sm text-[#776c60] mt-1">{saved.ingredients}</p>
                      </div>
                      <button
                        onClick={() => openSavedRecipe(saved)}
                        className="mt-5 w-full bg-[#174b35] text-white rounded-full py-3 font-semibold hover:bg-[#103b29] transition"
                      >
                        View Full Recipe <ArrowRight size={16} className="inline ml-2" />
                      </button>
                      <p className="text-xs text-[#8b8175] mt-4">
                        Saved: {new Date(saved.created_at).toLocaleString()}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-10 bg-[#fff9ef] rounded-2xl border border-dashed border-[#d8c6ac]">
              <span className="text-5xl">🔐</span>
              <h3 className="font-serif text-xl font-bold mt-3">Your personal recipe box</h3>
              <p className="text-sm text-[#776c60] mt-2">
                Sign in or create a free account to save, view and manage your recipes.
              </p>
              <button
                onClick={openLogin}
                className="mt-5 bg-[#b51f2b] text-white rounded-full px-7 py-3 font-semibold"
              >
                <User size={17} className="inline mr-2" />Sign In / Sign Up
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="recipes" className="max-w-[1400px] mx-auto px-5 md:px-10 py-10">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-7">
          <div>
            <div className="flex items-center gap-3">
              <ChefHat size={35} />
              <h2 className="font-serif text-3xl md:text-4xl font-bold">Popular Recipes</h2>
            </div>
            <p className="text-[#776c60] mt-2">Explore 20 handpicked festive recipes for you.</p>
          </div>
          <span className="bg-[#e8f2e9] text-[#17613f] rounded-full px-4 py-2 text-sm font-bold">
            {filteredRecipes.length} Recipes Found
          </span>
        </div>

        {favoriteMessage && (
          <div className="mb-5 rounded-xl bg-white border border-[#eadbc4] px-5 py-3 text-sm text-[#174b35]">
            {favoriteMessage}
          </div>
        )}

        <div className="bg-white border border-[#eadbc4] shadow-sm rounded-3xl p-5 md:p-6 mb-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={21} className="text-[#174b35]" />
              <h3 className="font-serif text-xl font-bold">Find Your Perfect Recipe</h3>
            </div>
            <button
              onClick={() => {
                if (!token || !currentUser) {
                  openLogin()
                  return
                }
                setShowFavoritesOnly(current => !current)
              }}
              className={`rounded-full px-5 py-2.5 text-sm font-bold border transition ${showFavoritesOnly ? 'bg-[#b51f2b] text-white border-[#b51f2b]' : 'bg-[#fff0ed] text-[#b51f2b] border-[#f0d1ce] hover:bg-[#ffe4e0]'}`}
            >
              <Heart size={16} className={`inline mr-2 ${showFavoritesOnly ? 'fill-white' : 'fill-[#b51f2b]'}`} />
              {showFavoritesOnly ? 'Showing My Favourites' : `My Favourites (${favourites.length})`}
            </button>
          </div>

          <div className="relative">
            <Search size={21} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9a8c7b]" />
            <input
              id="recipe-search"
              type="text"
              value={recipeSearch}
              onChange={event => setRecipeSearch(event.target.value)}
              placeholder="Search by recipe name, ingredient or category..."
              className="w-full border border-[#d8c6ac] rounded-2xl py-4 pl-12 pr-12 outline-none focus:border-[#174b35] focus:ring-2 focus:ring-[#174b35]/10"
            />
            {recipeSearch && (
              <button
                onClick={() => setRecipeSearch('')}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#776c60] hover:text-[#b51f2b]"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <div className="mt-5">
            <p className="text-sm font-bold mb-3 text-[#574d41]">Browse by category</p>
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setCategoryFilter(category)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold border transition ${categoryFilter === category ? 'bg-[#174b35] text-white border-[#174b35]' : 'bg-[#fff9ef] text-[#574d41] border-[#eadbc4] hover:border-[#174b35]'}`}
                >
                  {category === 'All' ? '✨ All Recipes' : category}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold mb-3 text-[#574d41]">Preparation time</p>
              <div className="flex flex-wrap gap-2">
                {['Any time', '15 minutes or less', '30 minutes or less', '45 minutes or less'].map(time => (
                  <button
                    key={time}
                    onClick={() => setTimeFilter(time)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold border transition ${timeFilter === time ? 'bg-[#b51f2b] text-white border-[#b51f2b]' : 'bg-[#fff9ef] text-[#574d41] border-[#eadbc4] hover:border-[#b51f2b]'}`}
                  >
                    <Clock size={14} className="inline mr-1" />{time}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={clearFilters} className="text-[#b51f2b] font-bold text-sm hover:underline">
              <RefreshCw size={15} className="inline mr-1" />Clear all filters
            </button>
          </div>
        </div>

        {favoritesLoading && (
          <p className="text-center text-sm text-[#776c60] mb-5">
            <LoaderCircle size={16} className="inline animate-spin mr-2" />
            Loading your favourites...
          </p>
        )}

        {filteredRecipes.length > 0 ? (
          <>
            <div className="flex gap-5 overflow-x-auto pb-6 snap-x snap-mandatory horizontal-recipe-scroll">
              {filteredRecipes.map(recipe => (
                <article
                  key={recipe.name}
                  className="flex-none w-[260px] sm:w-[280px] bg-white rounded-3xl overflow-hidden shadow-md border border-[#eee0ce] group hover:-translate-y-1 transition snap-start"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img src={recipe.image} alt={recipe.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    <span className="absolute top-3 left-3 bg-[#17613f] text-white rounded-full px-3 py-1 text-xs font-bold">{recipe.tag}</span>
                    <button
                      onClick={() => toggleFavourite(recipe.name)}
                      disabled={favoriteAction === recipe.name}
                      aria-label={favourites.includes(recipe.name) ? 'Remove from favourites' : 'Add to favourites'}
                      title={favourites.includes(recipe.name) ? 'Remove favourite' : 'Add favourite'}
                      className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md disabled:opacity-50"
                    >
                      {favoriteAction === recipe.name
                        ? <LoaderCircle size={20} className="animate-spin text-[#b51f2b]" />
                        : <Heart size={20} className={favourites.includes(recipe.name) ? 'fill-red-600 text-red-600' : 'text-[#b51f2b]'} />}
                    </button>
                  </div>
                  <div className="p-4">
                    <h3 className="font-serif font-bold text-lg">{recipe.name}</h3>
                    <div className="flex justify-between text-sm text-[#776c60] mt-3">
                      <span><Clock size={15} className="inline mr-1" />{recipe.time}</span>
                      <span><ChefHat size={15} className="inline mr-1" />{recipe.servings}</span>
                    </div>
                    <button
                      onClick={() => openPopularRecipe(recipe)}
                      className="mt-4 w-full border border-[#d8c6ac] rounded-full py-2 font-semibold hover:bg-[#174b35] hover:text-white transition"
                    >
                      View Recipe <ArrowRight size={16} className="inline ml-1" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <p className="text-center text-sm text-[#776c60] mt-1">
              ← Scroll sideways to explore more delicious recipes →
            </p>
          </>
        ) : (
          <div className="bg-white border border-dashed border-[#d8c6ac] rounded-3xl text-center py-14 px-5">
            <div className="text-6xl mb-4">{showFavoritesOnly ? '❤️' : '🍽️'}</div>
            <h3 className="font-serif text-2xl font-bold">
              {showFavoritesOnly ? 'No favourite recipes yet!' : 'No recipes found!'}
            </h3>
            <p className="text-[#776c60] mt-2 max-w-md mx-auto">
              {showFavoritesOnly
                ? 'Tap the heart on any recipe to add it to your favourites.'
                : 'We could not find a recipe matching your search or filters. Try another keyword or clear your filters.'}
            </p>
            <button
              onClick={clearFilters}
              className="mt-6 bg-[#174b35] text-white rounded-full px-7 py-3 font-bold hover:bg-[#103b29] transition"
            >
              <RefreshCw size={17} className="inline mr-2" />
              {showFavoritesOnly ? 'Show All Recipes' : 'Clear Filters'}
            </button>
          </div>
        )}
      </section>

      <AIKitchenTools
        recipes={[
          ...recipes.map(recipe => ({
            name: recipe.name,
            ingredients: recipe.ingredients.join(', '),
            instructions: recipe.instructions,
            time: recipe.time,
          })),
          ...savedRecipes.map(saved => ({
            name: saved.recipe_name || 'AI Generated Recipe',
            ingredients: saved.ingredients,
            instructions: saved.recipe,
            time: saved.prep_time > 0
              ? `${saved.prep_time} minutes`
              : undefined,
          })),
          ...(generatedRecipe
            ? [{
                name: formattedRecipe?.name || 'AI Generated Recipe',
                ingredients: generatedIngredients,
                instructions: generatedRecipe,
              }]
            : []),
        ]}
      />

      <section id="community" className="text-center py-14 px-5 bg-[#f8ead8]">
        <Sparkles className="mx-auto text-[#b51f2b]" size={32} />
        <h2 className="font-serif text-3xl md:text-4xl font-bold mt-3">Made for Food Lovers ❤️</h2>
        <p className="text-[#776c60] mt-3">Discover recipes, share family favourites and celebrate together.</p>
        <button
          onClick={openLogin}
          className="mt-6 bg-[#b51f2b] text-white rounded-full px-7 py-3 font-bold hover:bg-[#921923] transition"
        >
          Join Our Community <ArrowRight size={17} className="inline ml-2" />
        </button>
      </section>

      <footer id="about" className="bg-[#103b29] text-white px-5 md:px-10 py-10">
        <div className="max-w-[1400px] mx-auto grid md:grid-cols-3 gap-8 items-center">
          <div>
            <h2 className="font-serif text-2xl font-bold">Festive Food AI 🎄</h2>
            <p className="text-green-100 text-sm mt-2">A little magic in every meal.</p>
          </div>

          <form onSubmit={handleSubscribe} className="flex bg-white rounded-full p-1.5">
            <Mail className="text-gray-500 ml-3 self-center" />
            <input
              type="email"
              required
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="Enter your email..."
              className="min-w-0 flex-1 px-3 text-gray-800 outline-none bg-transparent"
            />
            <button className="bg-[#b51f2b] text-white rounded-full px-5 py-3 font-bold">
              Subscribe
            </button>
          </form>

          <div className="flex items-center justify-center md:justify-end gap-5">
            <Video size={22} />
            <Camera size={22} />
            <Code2 size={22} />
            <Headphones size={22} />
          </div>
        </div>

        {subscribed && (
          <p className="text-center text-[#f5d78a] mt-5">
            Thanks for subscribing! ❤️
          </p>
        )}

        <div className="max-w-[1400px] mx-auto border-t border-white/20 mt-8 pt-5 text-center text-sm text-green-100">
          Made with ❤️ for food lovers · © 2026 Festive Food AI
        </div>
      </footer>

      {selectedRecipe && (
        <RecipeDetails
          recipe={selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
        />
      )}

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  )
}

export default App
