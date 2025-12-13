import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { IFavoritesResponse } from './interfaces/favorites.interface';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly artistSelectFields = {
    id: true,
    name: true,
    grammy: true,
  };

  private readonly albumSelectFields = {
    id: true,
    name: true,
    year: true,
    artistId: true,
  };

  private readonly trackSelectFields = {
    id: true,
    name: true,
    artistId: true,
    albumId: true,
    duration: true,
  };

  async findAll(): Promise<IFavoritesResponse> {
    // Получить всех избранных артистов
    const favoriteArtists = await this.prisma.favoriteArtist.findMany({
      include: {
        artist: {
          select: this.artistSelectFields,
        },
      },
    });

    // Получить все избранные альбомы
    const favoriteAlbums = await this.prisma.favoriteAlbum.findMany({
      include: {
        album: {
          select: this.albumSelectFields,
        },
      },
    });

    // Получить все избранные треки
    const favoriteTracks = await this.prisma.favoriteTrack.findMany({
      include: {
        track: {
          select: this.trackSelectFields,
        },
      },
    });

    return {
      artists: favoriteArtists.map((fa) => fa.artist),
      albums: favoriteAlbums.map((fa) => fa.album),
      tracks: favoriteTracks.map((ft) => ft.track),
    };
  }

  async addArtist(id: string): Promise<void> {
    // Проверить что артист существует
    const artist = await this.prisma.artist.findUnique({
      where: { id },
    });

    if (!artist) {
      throw new UnprocessableEntityException('Artist does not exist');
    }

    // Проверить что артист еще не в избранном
    const existing = await this.prisma.favoriteArtist.findUnique({
      where: { artistId: id },
    });

    if (existing) {
      return; // Уже добавлен
    }

    // Добавить в избранное
    await this.prisma.favoriteArtist.create({
      data: {
        artistId: id,
      },
    });
  }

  async removeArtist(id: string): Promise<void> {
    // Проверить что артист в избранном
    const favorite = await this.prisma.favoriteArtist.findUnique({
      where: { artistId: id },
    });

    if (!favorite) {
      throw new NotFoundException('Artist is not in favorites');
    }

    // Удалить из избранного
    await this.prisma.favoriteArtist.delete({
      where: { artistId: id },
    });
  }

  async addAlbum(id: string): Promise<void> {
    // Проверить что альбом существует
    const album = await this.prisma.album.findUnique({
      where: { id },
    });

    if (!album) {
      throw new UnprocessableEntityException('Album does not exist');
    }

    // Проверить что альбом еще не в избранном
    const existing = await this.prisma.favoriteAlbum.findUnique({
      where: { albumId: id },
    });

    if (existing) {
      return; // Уже добавлен
    }

    // Добавить в избранное
    await this.prisma.favoriteAlbum.create({
      data: {
        albumId: id,
      },
    });
  }

  async removeAlbum(id: string): Promise<void> {
    // Проверить что альбом в избранном
    const favorite = await this.prisma.favoriteAlbum.findUnique({
      where: { albumId: id },
    });

    if (!favorite) {
      throw new NotFoundException('Album is not in favorites');
    }

    // Удалить из избранного
    await this.prisma.favoriteAlbum.delete({
      where: { albumId: id },
    });
  }

  async addTrack(id: string): Promise<void> {
    // Проверить что трек существует
    const track = await this.prisma.track.findUnique({
      where: { id },
    });

    if (!track) {
      throw new UnprocessableEntityException('Track does not exist');
    }

    // Проверить что трек еще не в избранном
    const existing = await this.prisma.favoriteTrack.findUnique({
      where: { trackId: id },
    });

    if (existing) {
      return; // Уже добавлен
    }

    // Добавить в избранное
    await this.prisma.favoriteTrack.create({
      data: {
        trackId: id,
      },
    });
  }

  async removeTrack(id: string): Promise<void> {
    // Проверить что трек в избранном
    const favorite = await this.prisma.favoriteTrack.findUnique({
      where: { trackId: id },
    });

    if (!favorite) {
      throw new NotFoundException('Track is not in favorites');
    }

    // Удалить из избранного
    await this.prisma.favoriteTrack.delete({
      where: { trackId: id },
    });
  }
}
