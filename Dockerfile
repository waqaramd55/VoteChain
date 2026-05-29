# ══════════════════════════════════════════════════════════════════════════
#  VoteChain — Multi-stage Dockerfile
#  Stage 1: Build React frontend
#  Stage 2: Build Java backend
#  Stage 3: Runtime image (serves both)
# ══════════════════════════════════════════════════════════════════════════

# ── Stage 1: Build React frontend ─────────────────────────────────────────
FROM node:20-alpine AS frontend-build

WORKDIR /ui
COPY ui/package*.json ./
RUN npm install --legacy-peer-deps
COPY ui/ ./
RUN npm run build
# Output: /ui/dist/

# ── Stage 2: Build Java backend ───────────────────────────────────────────
FROM eclipse-temurin:17-jdk-alpine AS backend-build

WORKDIR /app

# Copy both JDBC drivers
COPY lib/ ./lib/

# Copy Java source
COPY src/ ./src/

# Compile — include both SQL Server and MySQL drivers on classpath
RUN find src -name "*.java" > sources.txt && \
    mkdir -p out && \
    javac -cp "lib/mssql-jdbc-12.8.1.jre11.jar:lib/mysql-connector-j-9.3.0.jar" \
          -d out @sources.txt && \
    rm sources.txt

# ── Stage 3: Runtime ──────────────────────────────────────────────────────
FROM eclipse-temurin:17-jre-alpine

# Install Node to serve the React frontend as static files
RUN apk add --no-cache nodejs npm

WORKDIR /app

# Copy compiled Java classes and JARs
COPY --from=backend-build /app/out ./out
COPY --from=backend-build /app/lib ./lib

# Copy built React app into a public folder the Java server will serve
COPY --from=frontend-build /ui/dist ./public

EXPOSE 8080

# DB_TYPE=mysql tells DatabaseManager to use MySQL (Railway provides MYSQLHOST etc.)
ENV DB_TYPE=mysql

CMD ["java", \
     "-cp", "out:lib/mssql-jdbc-12.8.1.jre11.jar:lib/mysql-connector-j-9.3.0.jar", \
     "com.voting.Main"]
