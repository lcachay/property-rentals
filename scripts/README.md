# Utility Scripts

This directory contains utility scripts for managing the Property Rental Application.

## Available Scripts

### Start Scripts

**`start.sh` / `start.bat`**

- Starts the application **without Docker** (manual setup)
- Creates Python virtual environment if needed
- Installs dependencies
- Starts both backend and frontend servers
- Use this if you prefer not to use Docker

```bash
# Linux/Mac
./scripts/start.sh

# Windows
scripts\start.bat
```

**`start-docker.sh` / `start-docker.bat`**

- Starts the application **with Docker**
- Builds and starts Docker containers
- Runs database migrations
- Simplified setup with fewer dependencies

```bash
# Linux/Mac
./scripts/start-docker.sh

# Windows
scripts\start-docker.bat
```

### Verification Scripts

**`verify-setup.sh`**

- Verifies your development environment setup
- Checks for required dependencies (Docker, Node.js, Python, etc.)
- Validates project structure
- Reports any missing or misconfigured components

```bash
# Linux/Mac
./scripts/verify-setup.sh

# Windows (use Git Bash)
./scripts/verify-setup.sh
```

## Recommended Usage

**New to the project?**
Use the main quick-start scripts in the project root:

- `./quick-start.sh` (Linux/Mac)
- `quick-start.bat` (Windows)

These scripts automatically handle the complete setup process.

**Already set up?**
Use the scripts in this directory to start services individually or verify your setup.

## Need Help?

See the main [README.md](../README.md) or [docs/](../docs/) for detailed documentation.
