import { useState } from "react";
import { useAll, useDb } from "jazz-tools/react";
import { app, type Todo, type Category } from "./jazz.generated.ts";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { CATEGORY_ICONS, CATEGORY_COLORS } from "./constants";
import { faFilePen, faTrashCan, faPlus, faBriefcase, faCircleCheck, faCircleDot, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { UnifiedStatusPill } from "./UnifiedStatusPill.tsx";
import { ensurePersistence } from "./utils/ensurePersistence"

/**
 * APPROACH 1: Traditional Controlled Component
 * 
 * CHARACTERISTICS:
 * - Uses React useState to track input values character-by-character.
 * - Triggers a React re-render on EVERY SINGLE keystroke in the input field.
 * - Requires manual state reset (setNewTodoTitle("")) after database submission.
 * - Creates unnecessary "glue code" between the DOM input and local state.
 */

export default function TodoList() {

  const db = useDb();

  // Subscribe to Jazz's reactive local store:
  const { data: todos = [], isLoading: isTodosLoading } = useAll(app?.todos);
  const { data: categories = [], isLoading: isCategoriesLoading } = useAll(app?.categories);

  const [newTodoTitle, setNewTodoTitle] = useState<string>("");
  // 1. Name the state exactly like the key expected by Jazz (for shorthand use in db.insert()):
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);

  const [editingId, setEditingId] = useState<string | null>(null);

  // Initialized with "All" so all todos are displayed on mount:
  const [activeFilterId, setActiveFilterId] = useState<string>("All");
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [todoToDelete, setTodoToDelete] = useState<string | null>(null);

  if (!app || !app.todos || !app.categories) {
    return (
      <p className="text-center text-slate-400 py-8 animate-pulse">
        Initializing Jazz schema...
      </p>
    );
  }

  if (isTodosLoading || isCategoriesLoading) {
    return (
      <p className="text-center text-slate-400 py-8 animate-pulse">
        Loading and syncing...
      </p>
    );
  }

  // ONE-LINER version (see other versions in TodoListPureLofi.tsx for a more readable approach):
  const filteredTodos = activeFilterId === "All"
    ? todos
    : todos.filter((todo) => activeFilterId === "none" ? !todo.categoryId : todo.categoryId === activeFilterId);

  const handleAddTodo = (e: React.SubmitEvent<HTMLFormElement>) => {

    e.preventDefault();

    // 2. Clean the string ONCE and evaluate using the exact field name (for shorthand use in db.insert()):
    const title = newTodoTitle.trim();
    if (!title) return; // Guard clause: blocks execution if the trimmed string is empty ("")
    void ensurePersistence("write")

    // 3. Write the clean data to the local store: UI updates instantly, 
    // then the data is persisted in the background:
    db.insert(app.todos, {
      title,
      done: false,
      categoryId,
    });
    
    // 4. Manual cleanup of the intermediate states:
    setNewTodoTitle("");
    setCategoryId(undefined)
  };

  const toggleTodo = (id: string, currentStatus: boolean) => {
    void ensurePersistence("write")
    db.update(app.todos, id, { done: !currentStatus });
  };

  const handleLiveEdit = (id: string, newText: string) => {
    void ensurePersistence("write")
    db.update(app.todos, id, { title: newText });
  };

  const confirmDeleteTodo = () => {
    if (!todoToDelete) return;
    void ensurePersistence("write");
    db.delete(app.todos, todoToDelete);
    setTodoToDelete(null);
  };

  const selectedCategoryName = categories?.find((c: Category) => c.id === categoryId)?.name;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-8">
      <div className="w-full max-w-md mx-auto bg-white shadow-xl rounded-2xl py-6 px-3 sm:px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-blue-900 flex items-center gap-2">
            <FontAwesomeIcon icon={faFilePen} />
            <span>Tiny FullyLoFi To-Do</span>
          </h1>
          <UnifiedStatusPill />
        </div>

        {/* Create Form: */}
        <form onSubmit={handleAddTodo} className="flex flex-col mb-6 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              required pattern=".*\S.*"
              maxLength={30}
              value={newTodoTitle}
              // Re-render the component on every keypress:
              onChange={(e) => {
                setNewTodoTitle(e.target.value)
                console.log(
                  "%c 🟣 [Controlled] %c Keypress %c %s ",
                  "background: #7e22ce; color: #f3e8ff; font-weight: bold; padding: 3px 6px; border-top-left-radius: 6px; border-bottom-left-radius: 6px;",
                  "background: #ec4899; color: #ffffff; font-weight: bold; padding: 3px 6px;",
                  "background: #fbcfe8; color: #ec4899; font-weight: bold; padding: 3px 8px; border-top-right-radius: 6px; border-bottom-right-radius: 6px;",
                  e.target.value || "(empty)"
                );
              }}
              placeholder="Add a collaborative task..."
              className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-900 text-sm text-blue-900"
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-1 bg-blue-900 font-extrabold text-white transition-colors hover:bg-pink-600 
              h-8 w-8 rounded-full text-xs sm:h-auto sm:w-auto sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlus} />
            </button>
          </div>

          {/* Category Select: */}
          <div className="relative w-full">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full font-bold flex items-center justify-between px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-blue-900 outline-none text-left cursor-pointer"
            >
              <span className="truncate flex-1">{selectedCategoryName || "No category"}</span>
              <FontAwesomeIcon icon={faChevronDown} className="text-blue-900 text-[10px]" />
            </button>

            {isDropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-100 rounded-xl shadow-lg overflow-hidden z-20 py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryId(undefined);
                      setIsDropdownOpen(false);
                    }}
                    className="w-full text-left font-bold px-3 py-2 text-xs text-blue-900 hover:bg-slate-50 cursor-pointer"
                  >
                    No category
                  </button>
                  {categories.map((cat: Category) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryId(cat.id);
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left font-bold px-3 py-2 text-xs text-blue-900 hover:bg-blue-50 cursor-pointer"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </form>

        {/* Filter per category: */}
        <div className="flex flex-wrap gap-2 mb-4">

          <button
            onClick={() => setActiveFilterId("All")}
            className={`rounded-full px-2 py-1 text-xs transition-colors cursor-pointer sm:px-3 sm:py-1 sm:font-extrabold 
              ${activeFilterId === "All"
                ? "bg-blue-900 text-white font-extrabold"
                : "bg-slate-100 text-blue-900 hover:bg-slate-200 font-normal"
              }`}
          >
            All ({todos?.length || 0})
          </button>

          <button
            onClick={() => setActiveFilterId("none")}
            className={`rounded-full px-2 py-1 text-xs transition-colors cursor-pointer sm:px-3 sm:py-1 sm:font-extrabold 
              ${activeFilterId === "none"
                ? "bg-blue-900 text-white font-extrabold"
                : "bg-slate-100 text-blue-900 hover:bg-slate-200 font-normal"
              }`}
          >
            None ({todos?.filter(todo => !todo.categoryId).length || 0})
          </button>

          {categories.map((cat: Category) => {
            const categoryIcon = CATEGORY_ICONS[cat.iconKey || ""] || faBriefcase;
            const styles = CATEGORY_COLORS[cat.color || "marine"] || CATEGORY_COLORS.marine;

            return (
              <button
                key={cat.id}
                onClick={() => setActiveFilterId(cat.id)}
                className={`rounded-full px-2 py-1 text-xs transition-colors cursor-pointer sm:px-3 sm:py-1 sm:font-extrabold 
                  ${activeFilterId === cat.id
                    ? `${styles.activeBg} text-white font-extrabold`
                    : `${styles.text} bg-slate-100 hover:bg-slate-200 font-normal`
                  }`}
              >
                <FontAwesomeIcon icon={categoryIcon} className="mr-1" />
                {cat.name} ({todos.filter((todo) => todo.categoryId === cat.id).length})
              </button>
            );
          })}
        </div>

        {/* Todos List: */}
        {filteredTodos.length === 0 ? (
          <p className="text-center text-sm text-slate-400 py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            No tasks found.
          </p>
        ) : (
          <ul className="space-y-3">
            {filteredTodos.map((todo: Todo) => {
              const attachedCategory = categories.find((c: Category) => c.id === todo.categoryId);
              const attachedIcon = CATEGORY_ICONS[attachedCategory?.iconKey || ""] || faBriefcase;
              const styles = CATEGORY_COLORS[attachedCategory?.color || "marine"] || CATEGORY_COLORS.marine;

              return (
                <li key={todo.id} className="flex items-center justify-between p-3 text-blue-900 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-100 transition-all">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleTodo(todo.id, todo.done)}
                      className={`text-lg cursor-pointer shrink-0 ${styles.text}`}
                    >
                      <FontAwesomeIcon icon={todo.done ? faCircleCheck : faCircleDot} />
                    </button>

                    {editingId === todo.id ? (
                      <input
                        type="text"
                        value={todo.title}
                        maxLength={30}
                        onChange={(e) => handleLiveEdit(todo.id, e.target.value)}
                        onBlur={() => setEditingId(null)}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "Escape") setEditingId(null);
                        }}
                        className={`flex-1 min-w-0 bg-white px-2 py-0.5 border ${styles.border} rounded text-sm outline-none`}
                      />
                    ) : (
                      <span
                        onClick={() => setEditingId(todo.id)}
                        className={`text-sm cursor-pointer flex-1 truncate ${todo.done ? "line-through text-slate-400 font-medium" : `${styles.text} font-bold`
                          }`}
                      >
                        {todo.title}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {attachedCategory && (
                      <span className={`text-sm font-semibold ${styles.lightBg}`}>
                        <FontAwesomeIcon icon={attachedIcon} />
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setTodoToDelete(todo.id)}
                      className="text-sm p-1 text-slate-400 hover:text-pink-500 cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faTrashCan} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Delete Modal: */}
        {todoToDelete !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={() => setTodoToDelete(null)} />
            <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-xl border border-slate-100 p-5 z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-500 text-sm">
                  <FontAwesomeIcon icon={faTrashCan} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-pink-500">Delete this task?</h3>
                  <p className="text-xs text-slate-500 mt-0.5">This action cannot be undone.</p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 mt-5">
                <button
                  type="button"
                  onClick={() => setTodoToDelete(null)}
                  className="bg-slate-100 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteTodo}
                  className="px-3 py-1.5 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                >
                  Delete Task
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}