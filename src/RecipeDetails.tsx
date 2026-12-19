
import { ArrowLeft, ChefHat, Clock, Users, Utensils, X } from 'lucide-react'

export type RecipeDetailsData = {
  name: string
  image?: string
  time: string
  servings: string
  ingredients: string
  instructions: string
}

type Props = {
  recipe: RecipeDetailsData
  onClose: () => void
}

export default function RecipeDetails({ recipe, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm overflow-y-auto p-4 md:p-8">
      <div className="max-w-4xl mx-auto bg-[#fffaf2] rounded-3xl overflow-hidden shadow-2xl my-5">
        {recipe.image && (
          <div className="relative h-56 md:h-80">
            <img
              src={recipe.image}
              alt={recipe.name}
              className="w-full h-full object-cover"
            />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 bg-white rounded-full p-3 shadow-lg"
              aria-label="Close recipe"
            >
              <X size={22} />
            </button>
          </div>
        )}

        <div className="p-6 md:p-10">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-[#b51f2b] font-semibold mb-6 hover:gap-3 transition-all"
          >
            <ArrowLeft size={19} /> Back to recipes
          </button>

          <span className="inline-block bg-[#e8f2e9] text-[#17613f] rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide">
            🎄 Festive Food AI Recipe
          </span>

          <h1 className="font-serif text-3xl md:text-5xl font-bold mt-4 text-[#26382b]">
            {recipe.name}
          </h1>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-7">
            <div className="bg-white rounded-2xl p-4 border border-[#eadbc4]">
              <Clock className="text-[#b51f2b] mb-2" />
              <p className="text-xs text-[#776c60]">Preparation time</p>
              <p className="font-bold mt-1">{recipe.time}</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#eadbc4]">
              <Users className="text-[#17613f] mb-2" />
              <p className="text-xs text-[#776c60]">Servings</p>
              <p className="font-bold mt-1">{recipe.servings}</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#eadbc4] col-span-2 sm:col-span-1">
              <ChefHat className="text-[#bd9b59] mb-2" />
              <p className="text-xs text-[#776c60]">Recipe type</p>
              <p className="font-bold mt-1">Festive Special</p>
            </div>
          </div>

          <div className="mt-9">
            <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
              <Utensils className="text-[#b51f2b]" />
              Ingredients
            </h2>

            <div className="bg-white border border-[#eadbc4] rounded-2xl p-5 mt-4">
              {recipe.ingredients.split(/[,;\n]+/).filter(Boolean).map((item, index) => (
                <div key={index} className="flex items-center gap-3 py-2 border-b last:border-0 border-[#f0e5d5]">
                  <span className="w-2 h-2 rounded-full bg-[#17613f]" />
                  <span>{item.trim()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-9">
            <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
              <ChefHat className="text-[#b51f2b]" />
              Cooking Instructions
            </h2>

            <div className="bg-white border border-[#eadbc4] rounded-2xl p-5 md:p-7 mt-4 whitespace-pre-wrap break-words leading-8 text-[#374438]">
              {recipe.instructions}
            </div>
          </div>

          <button
            onClick={onClose}
            className="mt-8 w-full bg-[#174b35] text-white rounded-full py-4 font-bold hover:bg-[#103b29] transition"
          >
            <ArrowLeft size={18} className="inline mr-2" />
            Back to Recipes
          </button>
        </div>
      </div>
    </div>
  )
}
