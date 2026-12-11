# Finance Tracker Project

This is our project, it is self hosted using Docker! We used docker so it can make your time trying to run the program so much more easier. So here are the instructions to install docker.

## Prerequisites

- Docker
- Docker Compose

## Installation

### Windows

1. Download [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Install Docker Desktop.
3. Enable WSL 2 integration.

### Linux

Install Docker using the official repository:

```bash
sudo apt update
sudo apt install docker-ce docker-compose-plugin
```

## Running the Application

While in the /Finance_Tracker_Project/ directory there is a file called "compose.yaml"

In that directory run:
```bash
docker compose up --build
```

You can enable detached mode by instead using:
```bash
docker compose up -d --build
```

To Check container status:
```bash
docker compose ps
```

Once the containers finished building, which would take a while. the website will be avaiable locally on http://localhost:5173 

## Useful Commands

| Command | Description |
|---|---|
| `docker compose up -d` | Start containers |
| `docker compose down` | Stop containers |
| `docker compose down -v` | Stop containers and deletes the storage volumes it made |
