import { Client } from "@deno/sandbox";

const client = new Client();

async function initSandbox() {
  console.log("Creating a bootable volume...");

  const volume = await client.volumes.create({
    region: "ord",
    slug: "fun-with-python",
    capacity: "10GiB",
    from: "builtin:debian-13",
  });

  console.log("Booting a sandbox with the volume as root...");

  await using sandbox = await client.sandboxes.create({
    region: "ord",
    root: volume.slug,
  });

  console.log("Updating apt and installing Python...");

  await sandbox.sh`sudo apt-get update -qq`;
  await sandbox.sh`sudo apt-get install -y python3 python3-pip python3-venv python3-dev build-essential`;

  console.log("Installing common packages...");

  await sandbox.sh`sudo pip3 install --break-system-packages \
    requests \
    httpx \
    numpy \
    pandas \
    python-dotenv`;

  console.log("Verifying Python installation...");

  await sandbox.sh`python3 --version`;
  await sandbox.sh`pip3 --version`;

  return volume.id;
}

const volumeId = await initSandbox();

console.log("Snapshotting the volume...");

const snapshot = await client.volumes.snapshot(volumeId, {
  slug: "fun-with-python-snapshot",
});

console.log("Created Python snapshot " + snapshot.id);
