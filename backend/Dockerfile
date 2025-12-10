# Use an official Node runtime as a parent image
FROM node:18-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json first
# This allows Docker to cache dependencies if they haven't changed
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the backend code into the container
COPY . .

# Make port 5000 (or whatever port your backend uses) available
EXPOSE 5000

# Start the application
# Use 'node index.js' or whatever your start script is in package.json
CMD ["npm", "run", "dev"]