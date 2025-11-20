const fs = require("fs/promises");

(async () => {
  // comands
  const CREATE_FILE = "create a file";
  const DELETE_FILE = "delete the file";
  const RENAME_FILE = "rename the file";
  const ADD_TO_FILE = "add to the file";

  //createFile function
  const createFile = async (path) => {
    try {
      //we want to check wether or not we aleady have the file
      const existingFileHandle = await fs.open(path, "r");
      existingFileHandle.close();

      //we already have that file...
      return console.log(`The file ${path} already exists}`);
    } catch (err) {
      //create the file
      const newFileHandle = await fs.open(path, "w");
      console.log(`A new file ${path} was created  sucessfully!`);
      newFileHandle.close();
    }
  };

  //deleteFile function
  const deleteFile = async (path) => {
    try {
      await fs.access(path);     

      await fs.unlink(path);

      console.log(`File '${path}' deleted successfully.`);

    } catch (error) {
       if (err.code === "ENOENT") {
      console.log(`The file ${path} does not exist.`);
    } else {
      console.log("An unexpected error occurred:", err);
    }
    }
  };


  //renameFile function
  const renameFile = async (oldPath, newPath) => {
    try {
      const renamedFile = await fs.rename(oldPath, newPath);
      console.log(`Renaming ${oldPath} to ${newPath}`);
      renamedFile.close();
      return console.log(
        `The file ${oldPath} was renamed to ${newPath} successfully!`,
      );
    } catch (err) {
      console.log(`The file ${oldPath} does not exist.`);
    }
  };

  //addToFile function
  const addToFile = async (path, content) => {
    try{
      await fs.appendFile(path, content)
      console.log(`Content successfully appended to ${path}`)
      
    }catch(err){
        console.error(`Error appending to file ${path}:`, err.message);
  }
    
  };

  const commandFileHandler = await fs.open("./command.txt", "r");

  commandFileHandler.on("change", async () => {
    //get the file size
    const size = (await commandFileHandler.stat()).size;
    //allocate our buffer wwith the size of the file
    const buff = Buffer.alloc(size);
    //the location at which we want to start filling our buffer
    const offset = 0;
    //how many bytes we want to read
    const length = buff.byteLength;
    //the position that we want to start reading from to the end of the file
    const position = 0;

    // Read the updated content
    await commandFileHandler.read(buff, offset, length, position);

    //reading the content from the buffer
    //decorder 01 => meaningful
    //encoder meaningful => 01

    const command = buff.toString("utf-8");

    //create a file
    //create a file <path>
    if (command.includes(CREATE_FILE)) {
      const filePath = command.substring(CREATE_FILE.length + 1);
      createFile(filePath);
    }

    //delete a file
    // delete the file <path>
    if (command.includes(DELETE_FILE)) {
      const filePath = command.substring(DELETE_FILE.length + 1);
      deleteFile(filePath);
    }

    //rename file:
    //rename the file <path> to <new-path>
    if (command.includes(RENAME_FILE)) {
      const _idx = command.indexOf(" to ");
      const oldPath = command.substring(RENAME_FILE.length + 1, _idx);
      const newPath = command.substring(_idx + 4);

      renameFile(oldPath, newPath);
    }

    //add to file:
    //add to the file <path> this conent: <content>
    if (command.includes(ADD_TO_FILE)) {
      const _idx = command.indexOf(" this content: ");
      const filePath = command.substring(ADD_TO_FILE.length + 1, _idx);
      const content = command.substring(_idx + 15);

      addToFile(filePath, content);
    }
  });

  //Watcher...
  const watcher = fs.watch("./command.txt");
  for await (const event of watcher) {
    if (event.eventType === "change") {
      console.log("The file was changed!");
      commandFileHandler.emit("change");
    }
  }
})();
