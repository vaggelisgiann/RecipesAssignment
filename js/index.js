const { useState, useEffect } = React; // React Hooks for state and lifecycle management

function RecipesApp() { // Main React component for the recipe sharing platform
    const [isLoggedIn, setIsLoggedIn] = useState(false); // State to track if user is logged in
    const [user, setUser] = useState(null); // State to store the current user's username
    const [recipes, setRecipes] = useState([]); // State to store the list of recipes fetched from the server
    const [view, setView] = useState('feed'); // Views: 'feed', 'login', 'register'

    // Auth Form States for both Login and Register
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Recipe Form States for adding a new recipe
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [ingredients, setIngredients] = useState('');
    const [instructions, setInstructions] = useState('');
    const [imageFile, setImageFile] = useState(null);

    useEffect(() => { // On component mount, check if user is already logged in and fetch recipes
        $.getJSON('api/check_auth.php', function(data) {
            if (data.logged_in) {
                setIsLoggedIn(true);
                setUser(data.username);
            }
            fetchRecipes(); // Fetch recipes regardless of login status to show the feed to guests as well
        });
    }, []);

    const fetchRecipes = () => { // Function to fetch recipes from the server and update state with the response
        $.getJSON('api/get_recipes.php', function(data) {
            setRecipes(data);
        });
    };

    const handleLogin = (e) => { // Function to handle user login, sends credentials to the server and updates state based on response
        e.preventDefault();
        $.ajax({
            url: 'api/login.php',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ username, password }), // Send username and password as JSON to the server
            success: function(res) {
                if (res.success) {
                    setIsLoggedIn(true);
                    setUser(username);
                    setView('feed');
                    Swal.fire("Welcome!", "Login successful.", "success");
                    fetchRecipes();
                } else {
                    Swal.fire("Error", res.message, "error");
                }
            }
        });
    };

    const handleRegister = (e) => { // Function to handle user registration, sends new user data to the server and updates state based on response 
        e.preventDefault();
        $.ajax({ // Send registration data to the server as JSON and handle the response to either log the user in or show an error message
            url: 'api/register.php',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ username, email, password }),
            success: function(res) { // Handle the response from the server after attempting to register a new user
                if (res.success) { // If registration is successful, show a success message and switch to the login view
                    Swal.fire("Success", "Account created successfully!", "success");
                    setView('login');
                } else { // If registration fails, show an error message with the reason provided by the server
                    Swal.fire("Error", res.message, "error");
                }
            }
        });
    };

    const handleLogout = () => { // Function to handle user logout, sends a request to the server to end the session and updates state to reflect logged out status
        $.getJSON('api/logout.php', function() {
            setIsLoggedIn(false);
            setUser(null);
            setView('feed');
            Swal.fire("Logged Out", "You are now browsing as a guest.", "info");
            fetchRecipes();
        });
    };

    const handleAddRecipe = (e) => { // Function to handle adding a new recipe, validates form data and sends it to the server as FormData (including image file if provided) and updates the recipe feed on success
        e.preventDefault();
        if (!title || !description || !ingredients || !instructions) {
            Swal.fire("Warning", "Please fill in all fields.", "warning");
            return;
        }

        let formData = new FormData(); // Create a new FormData object to send the recipe data, including the image file if one is selected
        formData.append('title', title); // Append the recipe title to the FormData object
        formData.append('description', description); // Append the recipe description to the FormData object
        formData.append('ingredients', ingredients); // Append the recipe ingredients to the FormData object
        formData.append('instructions', instructions); // Append the recipe instructions to the FormData object
        if (imageFile) formData.append('image', imageFile); // If an image file is selected, append it to the FormData object under the key 'image'

        $.ajax({ // Send the FormData containing the new recipe data to the server via POST request and handle the response to either show a success message and refresh the recipe feed or show an error message
            url: 'api/add_recipe.php', // URL of the server endpoint that handles adding a new recipe
            type: 'POST',
            data: formData,
            processData: false,
            contentType: false,
            success: function(res) { // Handle the response from the server after attempting to add a new recipe, showing a success message and refreshing the recipe feed if successful or showing an error message if it fails
                if(res.success) {
                    Swal.fire("Great Job Chef!", "Your recipe has been published!", "success");
                    setTitle(''); setDescription(''); setIngredients(''); setInstructions(''); setImageFile(null);
                    fetchRecipes();
                } else {
                    Swal.fire("Error", res.message, "error");
                }
            }
        });
    };

    const handleLike = (recipeId) => { // Function to handle liking a recipe, sends the recipe ID to the server to toggle the like status and updates the recipe feed to reflect the new like count and status
        $.ajax({
            url: 'api/like_recipe.php',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ recipe_id: recipeId }),
            success: function(res) {
                if (res.success) {
                    fetchRecipes();
                } else {
                    Swal.fire("Error", res.message, "error");
                }
            }
        });
    };

    return (
        <div>
            {/* Navbar */} 
            <nav className="navbar navbar-expand-lg navbar-dark bg-cooking mb-4 shadow-sm">
                <div className="container">
                    <span className="navbar-brand mb-0 h1 fs-3" style={{ cursor: 'pointer' }} onClick={() => setView('feed')}>
                        <i className="fa-solid fa-utensils me-2"></i> Trapeza
                    </span>
                    <div className="d-flex align-items-center">
                        {isLoggedIn ? (
                            <div className="text-white">
                                <span className="me-3"><i className="fa-solid fa-user-chef me-1"></i> <strong>{user}</strong></span>
                                <button className="btn btn-light btn-sm text-cooking fw-bold shadow-sm" onClick={handleLogout}>Logout</button>
                            </div>
                        ) : (
                            <div>
                                <button className="btn btn-outline-light btn-sm me-2" onClick={() => setView('login')}>Login</button>
                                <button className="btn btn-light btn-sm text-cooking fw-bold" onClick={() => setView('register')}>Register</button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            <div className="container">
                {/* Login View */}
                {view === 'login' && !isLoggedIn && (
                    <div className="row justify-content-center m-5">
                        <div className="col-md-5 card p-4 shadow-sm">
                            <h3 className="text-cooking text-center mb-3">User Login</h3> 
                            <form onSubmit={handleLogin}>
                                <input type="text" className="form-control mb-2" placeholder="Username" onChange={e => setUsername(e.target.value)} required />
                                <input type="password" className="form-control mb-3" placeholder="Password" onChange={e => setPassword(e.target.value)} required />
                                <button type="submit" className="btn btn-cooking w-100 mb-2">Login</button>
                                <button type="button" className="btn btn-link w-100 text-secondary text-decoration-none small" onClick={() => setView('register')}>Create an account</button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Register View */}
                {view === 'register' && !isLoggedIn && (
                    <div className="row justify-content-center m-5">
                        <div className="col-md-5 card p-4 shadow-sm">
                            <h3 className="text-cooking text-center mb-3">Member Registration</h3>
                            <form onSubmit={handleRegister}>
                                <input type="text" className="form-control mb-2" placeholder="Username" onChange={e => setUsername(e.target.value)} required />
                                <input type="email" className="form-control mb-2" placeholder="Email Address" onChange={e => setEmail(e.target.value)} required />
                                <input type="password" className="form-control mb-3" placeholder="Password" onChange={e => setPassword(e.target.value)} required />
                                <button type="submit" className="btn btn-cooking w-100 mb-2">Register</button>
                                <button type="button" className="btn btn-link w-100 text-secondary text-decoration-none small" onClick={() => setView('login')}>Already have an account? Login</button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Main Feed View */}
                {view === 'feed' && (
                    <div className="row">
                        {/* Sidebar Form */}
                        <div className="col-lg-4 mb-4">
                            {isLoggedIn ? (
                                <div className="card p-4 shadow-sm sticky-sidebar">
                                    <h4 className="text-cooking mb-3"><i className="fa-solid fa-circle-plus me-2"></i>New Recipe</h4>
                                    <form onSubmit={handleAddRecipe}>
                                        <div className="mb-2">
                                            <input type="text" className="form-control" placeholder="Recipe Title (e.g. Pasta)" value={title} onChange={e => setTitle(e.target.value)} required />
                                        </div>
                                        <div className="mb-2">
                                            <input type="text" className="form-control" placeholder="Short description / Tagline" value={description} onChange={e => setDescription(e.target.value)} required />
                                        </div>
                                        <div className="mb-2">
                                            <textarea className="form-control" placeholder="Ingredients (one per line)" rows="3" value={ingredients} onChange={e => setIngredients(e.target.value)} required></textarea>
                                        </div>
                                        <div className="mb-2">
                                            <textarea className="form-control" placeholder="Preparation steps..." rows="4" value={instructions} onChange={e => setInstructions(e.target.value)} required></textarea>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-muted small fw-bold">Dish Photo</label>
                                            <input type="file" className="form-control" accept="image/*" onChange={e => setImageFile(e.target.files[0])} />
                                        </div>
                                        <button type="submit" className="btn btn-cooking w-100 shadow-sm fw-bold">Publish Recipe</button>
                                    </form>
                                </div>
                            ) : (
                                <div className="card p-4 shadow-sm text-center bg-light border-0 sticky-sidebar">
                                    <i className="fa-solid fa-lock text-muted mb-2 fs-2"></i>
                                    <h5>Want to share a recipe?</h5>
                                    <p className="text-muted small">Log in to the platform to share your culinary creations with the community.</p>
                                    <button className="btn btn-sm btn-cooking w-100" onClick={() => setView('login')}>Login Now</button>
                                </div>
                            )}
                        </div>

                        {/* Recipes Feed */}
                        <div className="col-lg-8">
                            <h2 className="mb-4 text-dark fw-bold"><i className="fa-solid fa-fire-burner me-2 text-cooking"></i>Recent Recipes</h2>
                            {recipes.length === 0 ? (
                                <div className="alert alert-info border-0 shadow-sm">No recipes have been posted yet. Be the first!</div>
                            ) : (
                                <div className="row row-cols-1 row-cols-md-2 g-4">
                                    {recipes.map(recipe => (
                                        <div className="col" key={recipe.id}>
                                            <div className="card recipe-card h-100 shadow-sm">
                                                {recipe.image_path ? (
                                                    <img src={`uploads/${recipe.image_path}`} className="recipe-img" alt={recipe.title} />
                                                ) : (
                                                    <div className="bg-secondary text-white d-flex align-items-center justify-content-center recipe-img">
                                                        <i className="fa-solid fa-bowl-rice fs-1"></i>
                                                    </div>
                                                )}
                                                <div className="card-body d-flex flex-column">
                                                    <h4 className="card-title text-cooking mb-1 fw-bold">{recipe.title}</h4>
                                                    <div className="mb-2">
                                                        <span className="badge bg-light text-dark border small">
                                                            <i className="fa-solid fa-user text-muted me-1"></i> Chef: {recipe.username}
                                                        </span>
                                                    </div>
                                                    <p className="card-text text-muted small mb-3"><em>{recipe.description}</em></p>
                                                    
                                                    <div className="bg-light p-2 rounded mb-2 small">
                                                        <strong className="text-success"><i className="fa-solid fa-basket-shopping me-1"></i> Ingredients:</strong>
                                                        <p className="m-0 text-secondary mt-1" style={{ whiteSpace: 'pre-line' }}>{recipe.ingredients}</p>
                                                    </div>
                                                    
                                                    <div className="small mb-3 flex-grow-1">
                                                        <strong className="text-primary"><i className="fa-solid fa-list-check me-1"></i> Instructions:</strong>
                                                        <p className="m-0 text-secondary mt-1" style={{ whiteSpace: 'pre-line' }}>{recipe.instructions}</p>
                                                    </div>
                                                    
                                                    <div className="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
                                                        <button 
                                                            className={`btn btn-sm ${recipe.liked_by_me ? 'btn-danger' : 'btn-outline-danger'} border-0 fw-bold`} 
                                                            disabled={!isLoggedIn}
                                                            onClick={() => handleLike(recipe.id)}
                                                        >
                                                            <i className="fa-solid fa-heart me-1"></i> {recipe.likes} Likes
                                                        </button>
                                                        <span className="text-muted small">#Recipe-{recipe.id}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<RecipesApp />);