const API_BASE_URL = 'https://6916dfbea7a34288a27eb8fb.mockapi.io/books';

let isInitialized = false;
let bookToDelete = null;

const sampleBooks = [
    {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        publisher: "J. B. Lippincott & Co.",
        year: 1960,
        pages: 324,
        genre: "Fiction",
        isbn: "9780061120084",
        description: "A gripping tale of racial injustice and childhood innocence in the American South."
    },
    {
        title: "1984",
        author: "George Orwell",
        publisher: "Secker & Warburg",
        year: 1949,
        pages: 328,
        genre: "Science Fiction",
        isbn: "9780451524935",
        description: "A dystopian social science fiction novel about totalitarianism and surveillance."
    },
    {
        title: "Pride and Prejudice",
        author: "Jane Austen",
        publisher: "T. Egerton",
        year: 1813,
        pages: 432,
        genre: "Romance",
        isbn: "9780141439518",
        description: "A romantic novel of manners set in Georgian England."
    },
    {
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        publisher: "Charles Scribner's Sons",
        year: 1925,
        pages: 180,
        genre: "Fiction",
        isbn: "9780743273565",
        description: "A novel about the American Dream and the Jazz Age in Long Island."
    },
    {
        title: "Harry Potter and the Sorcerer's Stone",
        author: "J.K. Rowling",
        publisher: "Scholastic",
        year: 1997,
        pages: 309,
        genre: "Fantasy",
        isbn: "9780590353427",
        description: "The first book in the magical Harry Potter series."
    },
    {
        title: "The Hobbit",
        author: "J.R.R. Tolkien",
        publisher: "George Allen & Unwin",
        year: 1937,
        pages: 310,
        genre: "Fantasy",
        isbn: "9780547928227",
        description: "A fantasy novel about the quest of home-loving Bilbo Baggins."
    },
    {
        title: "The Catcher in the Rye",
        author: "J.D. Salinger",
        publisher: "Little, Brown and Company",
        year: 1951,
        pages: 277,
        genre: "Fiction",
        isbn: "9780316769174",
        description: "A story about teenage rebellion and alienation in New York City."
    },
    {
        title: "Sapiens",
        author: "Yuval Noah Harari",
        publisher: "Harper",
        year: 2011,
        pages: 443,
        genre: "Non-Fiction",
        isbn: "9780062316097",
        description: "A brief history of humankind from the Stone Age to the modern age."
    },
    {
        title: "The Da Vinci Code",
        author: "Dan Brown",
        publisher: "Doubleday",
        year: 2003,
        pages: 454,
        genre: "Mystery",
        isbn: "9780385504201",
        description: "A mystery thriller following symbologist Robert Langdon."
    },
    {
        title: "Educated",
        author: "Tara Westover",
        publisher: "Random House",
        year: 2018,
        pages: 334,
        genre: "Biography",
        isbn: "9780399590504",
        description: "A memoir about a woman who grows up in a survivalist family and eventually earns a PhD."
    }
];

// Initialize the app
async function initializeApp() {
    document.getElementById('setupNotice').classList.remove('active');
    document.getElementById('listView').classList.add('active');

    if (!isInitialized) {
        await populateSampleBooks();
        isInitialized = true;
    }

    loadBooks();
}

// Populate sample books
async function populateSampleBooks() {
    try {
        for (const book of sampleBooks) {
            try {
                await fetch(API_BASE_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(book)
                });
            } catch (error) {
                console.log('Sample book creation skipped:', error);
            }
        }
    } catch (error) {
        console.log('Sample population error:', error);
    }
}

// Load all books from API
async function loadBooks() {
    const loadingEl = document.getElementById('loadingList');
    const gridEl = document.getElementById('booksGrid');

    loadingEl.style.display = 'block';
    gridEl.innerHTML = '';

    try {
        const response = await fetch(API_BASE_URL);

        if (!response.ok) {
            throw new Error('Failed to fetch books');
        }

        const books = await response.json();
        loadingEl.style.display = 'none';

        if (books.length === 0) {
            gridEl.innerHTML = '<p style="text-align: center; color: #718096; padding: 40px;">No books found. Create your first book!</p>';
            return;
        }

        books.forEach(book => {
            const card = createBookCard(book);
            gridEl.appendChild(card);
        });

    } catch (error) {
        loadingEl.style.display = 'none';
        showMessage('Error loading books. Please check your API endpoint.', 'error');
        console.error('Error:', error);
    }
}

// Create book card element
function createBookCard(book) {
    const card = document.createElement('article');
    card.className = 'book-card';

    card.innerHTML = `
        <h3 onclick="showBookDetail(${book.id})">${escapeHtml(book.title)}</h3>
        <p><strong>Author:</strong> ${escapeHtml(book.author)}</p>
        <p><strong>Genre:</strong> ${escapeHtml(book.genre)}</p>
        <p><strong>Year:</strong> ${book.year}</p>
        <div class="book-card-actions">
            <button class="btn btn-edit" onclick="showEditView(${book.id})">Edit</button>
            <button class="btn btn-delete" onclick="openDeleteModal(${book.id})">Delete</button>
        </div>
    `;

    return card;
}

// Show book details
async function showBookDetail(bookId) {
    try {
        const response = await fetch(`${API_BASE_URL}/${bookId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch book details');
        }

        const book = await response.json();
        const detailsEl = document.getElementById('bookDetails');

        detailsEl.innerHTML = `
            <h2>${escapeHtml(book.title)}</h2>
            <div class="detail-row">
                <strong>Author:</strong> ${escapeHtml(book.author)}
            </div>
            <div class="detail-row">
                <strong>Publisher:</strong> ${escapeHtml(book.publisher)}
            </div>
            <div class="detail-row">
                <strong>Year:</strong> ${book.year}
            </div>
            <div class="detail-row">
                <strong>Pages:</strong> ${book.pages}
            </div>
            <div class="detail-row">
                <strong>Genre:</strong> ${escapeHtml(book.genre)}
            </div>
            <div class="detail-row">
                <strong>ISBN:</strong> ${escapeHtml(book.isbn)}
            </div>
            ${book.description ? `
            <div class="detail-row">
                <strong>Description:</strong><br>
                <p style="margin-top: 10px; line-height: 1.6;">${escapeHtml(book.description)}</p>
            </div>
            ` : ''}
        `;

        showView('detailView');
    } catch (error) {
        showMessage('Error loading book details.', 'error');
        console.error('Error:', error);
    }
}

// Show edit view with pre-filled form
async function showEditView(bookId) {
    try {
        const response = await fetch(`${API_BASE_URL}/${bookId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch book details');
        }

        const book = await response.json();

        // Pre-fill the form
        document.getElementById('editBookId').value = book.id;
        document.getElementById('editTitle').value = book.title;
        document.getElementById('editAuthor').value = book.author;
        document.getElementById('editPublisher').value = book.publisher;
        document.getElementById('editYear').value = book.year;
        document.getElementById('editPages').value = book.pages;
        document.getElementById('editGenre').value = book.genre;
        document.getElementById('editIsbn').value = book.isbn;
        document.getElementById('editDescription').value = book.description || '';

        showView('editView');
    } catch (error) {
        showMessage('Error loading book for editing.', 'error');
        console.error('Error:', error);
    }
}

// Update book
async function updateBook(event) {
    event.preventDefault();

    // Hide all error messages
    document.querySelectorAll('.error').forEach(el => el.style.display = 'none');

    const formData = new FormData(event.target);
    const bookId = formData.get('id');
    const bookData = {
        title: formData.get('title').trim(),
        author: formData.get('author').trim(),
        publisher: formData.get('publisher').trim(),
        year: parseInt(formData.get('year')),
        pages: parseInt(formData.get('pages')),
        genre: formData.get('genre'),
        isbn: formData.get('isbn').trim(),
        description: formData.get('description').trim()
    };

    // Validation
    let hasError = false;

    if (bookData.title.length < 1) {
        document.getElementById('editTitleError').style.display = 'block';
        hasError = true;
    }

    if (bookData.author.length < 2) {
        document.getElementById('editAuthorError').style.display = 'block';
        hasError = true;
    }

    if (bookData.year < 1000 || bookData.year > 2025) {
        document.getElementById('editYearError').style.display = 'block';
        hasError = true;
    }

    if (bookData.pages < 1 || bookData.pages > 10000) {
        document.getElementById('editPagesError').style.display = 'block';
        hasError = true;
    }

    if (!/^[0-9]{10,13}$/.test(bookData.isbn)) {
        document.getElementById('editIsbnError').style.display = 'block';
        hasError = true;
    }

    if (hasError) return;

    try {
        const response = await fetch(`${API_BASE_URL}/${bookId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookData)
        });

        if (!response.ok) {
            throw new Error('Failed to update book');
        }

        event.target.reset();
        showMessage('Book updated successfully!', 'success');
        showListView();

    } catch (error) {
        showMessage('Error updating book. Please try again.', 'error');
        console.error('Error:', error);
    }
}

// Open delete confirmation modal
function openDeleteModal(bookId) {
    bookToDelete = bookId;
    document.getElementById('deleteModal').classList.add('active');
}

// Close delete confirmation modal
function closeDeleteModal() {
    bookToDelete = null;
    document.getElementById('deleteModal').classList.remove('active');
}

// Confirm and execute delete
async function confirmDelete() {
    if (!bookToDelete) return;

    try {
        const response = await fetch(`${API_BASE_URL}/${bookToDelete}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete book');
        }

        showMessage('Book deleted successfully!', 'success');
        closeDeleteModal();
        loadBooks();

    } catch (error) {
        showMessage('Error deleting book. Please try again.', 'error');
        console.error('Error:', error);
        closeDeleteModal();
    }
}

// Create new book
async function createBook(event) {
    event.preventDefault();

    // Hide all error messages
    document.querySelectorAll('.error').forEach(el => el.style.display = 'none');

    const formData = new FormData(event.target);
    const bookData = {
        title: formData.get('title').trim(),
        author: formData.get('author').trim(),
        publisher: formData.get('publisher').trim(),
        year: parseInt(formData.get('year')),
        pages: parseInt(formData.get('pages')),
        genre: formData.get('genre'),
        isbn: formData.get('isbn').trim(),
        description: formData.get('description').trim()
    };

    // Validation
    let hasError = false;

    if (bookData.title.length < 1) {
        document.getElementById('titleError').style.display = 'block';
        hasError = true;
    }

    if (bookData.author.length < 2) {
        document.getElementById('authorError').style.display = 'block';
        hasError = true;
    }

    if (bookData.year < 1000 || bookData.year > 2025) {
        document.getElementById('yearError').style.display = 'block';
        hasError = true;
    }

    if (bookData.pages < 1 || bookData.pages > 10000) {
        document.getElementById('pagesError').style.display = 'block';
        hasError = true;
    }

    if (!/^[0-9]{10,13}$/.test(bookData.isbn)) {
        document.getElementById('isbnError').style.display = 'block';
        hasError = true;
    }

    if (hasError) return;

    try {
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookData)
        });

        if (!response.ok) {
            throw new Error('Failed to create book');
        }

        event.target.reset();
        showMessage('Book created successfully!', 'success');
        showListView();

    } catch (error) {
        showMessage('Error creating book. Please try again.', 'error');
        console.error('Error:', error);
    }
}

// Show list view
function showListView() {
    showView('listView');
    loadBooks();
}

// Show create view
function showCreateView() {
    showView('createView');
}

// Show specific view
function showView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');
}

// Show message
function showMessage(text, type) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
    messageEl.style.display = 'block';

    setTimeout(() => {
        messageEl.style.display = 'none';
    }, 5000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}