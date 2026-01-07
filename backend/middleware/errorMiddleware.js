// Error handling middleware
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error(err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    // Extract the field name from the error
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    const value = err.keyValue?.[field] || '';
    
    // Create a more descriptive error message
    let message = `Cette valeur existe déjà pour le champ "${field}"`;
    
    // Customize message based on field
    if (field === 'email') {
      message = 'Cet email est déjà utilisé. Veuillez utiliser un autre email.';
    } else if (field === 'isbn') {
      message = 'Cet ISBN existe déjà. Un livre avec cet ISBN est déjà enregistré.';
    } else if (field === 'name' && err.modelName === 'Category') {
      message = 'Cette catégorie existe déjà. Veuillez choisir un autre nom.';
    } else if (field === 'userId' && err.modelName === 'Profile') {
      message = 'Un profil existe déjà pour cet utilisateur.';
    } else if (field.includes('bookId') && field.includes('userId')) {
      message = 'Vous avez déjà ajouté un avis pour ce livre.';
    } else {
      message = `La valeur "${value}" existe déjà pour le champ "${field}". Veuillez utiliser une autre valeur.`;
    }
    
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error'
  });
};
