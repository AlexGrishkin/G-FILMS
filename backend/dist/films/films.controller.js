var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, UploadedFile, UploadedFiles, UseInterceptors, } from '@nestjs/common';
import { FilmsService } from './films.service.js';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
let FilmsController = class FilmsController {
    filmsService;
    constructor(filmsService) {
        this.filmsService = filmsService;
    }
    async getFilms() {
        return await this.filmsService.getFilms();
    }
    async getFilm(id) {
        return await this.filmsService.getDetailFilm(id);
    }
    async createFilm(body, file) {
        return this.filmsService.createFilm(body, file);
    }
    async deleteFilm(id) {
        await this.filmsService.deleteFilm(id);
    }
    async updateFilm(id, body, file) {
        return await this.filmsService.updateFilm(id, body, file);
    }
    async uploadFrames(id, files) {
        return await this.filmsService.uploadFilmFrames(id, files);
    }
    async deleteFilmFrame(id, frameId) {
        await this.filmsService.deleteFilmFrame(id, frameId);
    }
};
__decorate([
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FilmsController.prototype, "getFilms", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FilmsController.prototype, "getFilm", null);
__decorate([
    Post(),
    UseInterceptors(FileInterceptor('poster')),
    __param(0, Body()),
    __param(1, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FilmsController.prototype, "createFilm", null);
__decorate([
    Delete(':id'),
    HttpCode(204),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FilmsController.prototype, "deleteFilm", null);
__decorate([
    Patch(':id'),
    UseInterceptors(FileInterceptor('poster')),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], FilmsController.prototype, "updateFilm", null);
__decorate([
    Post(':id/images'),
    UseInterceptors(FilesInterceptor('images')),
    __param(0, Param('id')),
    __param(1, UploadedFiles()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Array]),
    __metadata("design:returntype", Promise)
], FilmsController.prototype, "uploadFrames", null);
__decorate([
    Delete(':id/images/:frameId'),
    HttpCode(204),
    __param(0, Param('id')),
    __param(1, Param('frameId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], FilmsController.prototype, "deleteFilmFrame", null);
FilmsController = __decorate([
    Controller('/films'),
    __metadata("design:paramtypes", [FilmsService])
], FilmsController);
export { FilmsController };
//# sourceMappingURL=films.controller.js.map