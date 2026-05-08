db = db.getSiblingDB('lexova');
db.createCollection('users');
db.createCollection('documents');
db.createCollection('templates');
print('Lexova database initialized');
